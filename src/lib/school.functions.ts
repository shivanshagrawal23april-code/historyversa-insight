import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";

const SchoolPackInput = z.object({
  topic: z.string().min(3).max(240),
  grade: z.string().min(1).max(40).default("Grade 8"),
  goal: z.enum(["understand", "revise", "project", "debate", "exam"]).default("understand"),
  difficulty: z.enum(["foundation", "standard", "advanced"]).default("standard"),
});

export type SchoolLearningPack = {
  id: string;
  topic: string;
  grade: string;
  goal: string;
  title: string;
  provocative_title: string;
  short_summary: string;
  quick_read: string;
  key_ideas: Array<{ title: string; explanation: string; evidence: string }>;
  timeline: Array<{ date: string; event: string; why_it_matters: string }>;
  comparison: {
    title: string;
    left_label: string;
    right_label: string;
    rows: Array<{ dimension: string; left: string; right: string; takeaway: string }>;
  } | null;
  today_i_learned: { headline: string; text: string };
  quiz: Array<{ question: string; options: string[]; answer_index: number; explanation: string }>;
  journey: Array<{ step: number; title: string; question: string; route: "explore" | "figures" | "debate" | "timeline" | "simulate" | "civilizations" }>;
  classroom: {
    discussion_question: string;
    activity: string;
    project_prompt: string;
    teacher_note: string;
  };
  uncertainties: Array<{ claim: string; note: string }>;
  visuals: Array<{ concept: string; category: string; era?: string; query: string; role: string; caption: string }>;
  sources: Array<{ title: string; url: string; publisher?: string; supports: string }>;
};

type GroundingChunk = { web?: { uri?: string; title?: string } };

function geminiKey(): string {
  const normalize = (raw: string | undefined) => {
    let value = raw?.trim() ?? "";
    value = value.replace(/^GEMINI_API_KEY\s*=\s*/i, "");
    return value.replace(/^["']|["']$/g, "").trim();
  };
  const candidates = [normalize(process.env.GEMINI_API_KEY), normalize(process.env.history)].filter(Boolean);
  const key = candidates.find((v) => v.startsWith("AIza")) ?? candidates[0];
  if (!key) throw new Error("Gemini API key is missing. Add the Google AI Studio key to Vercel.");
  if (!key.startsWith("AIza")) throw new Error("HistoryVerse needs a Google AI Studio Gemini key beginning with AIza.");
  return key;
}

function extractJson(text: string): unknown {
  const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The lesson response was not structured correctly. Please retry.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

const PackSchema = z.object({
  title: z.string().min(1).max(120),
  provocative_title: z.string().min(1).max(140),
  short_summary: z.string().min(1).max(700),
  quick_read: z.string().min(1).max(1800),
  key_ideas: z.array(z.object({ title: z.string(), explanation: z.string(), evidence: z.string() })).min(3).max(7),
  timeline: z.array(z.object({ date: z.string(), event: z.string(), why_it_matters: z.string() })).max(10),
  comparison: z.object({
    title: z.string(), left_label: z.string(), right_label: z.string(),
    rows: z.array(z.object({ dimension: z.string(), left: z.string(), right: z.string(), takeaway: z.string() })).min(3).max(7),
  }).nullable(),
  today_i_learned: z.object({ headline: z.string(), text: z.string() }),
  quiz: z.array(z.object({
    question: z.string(), options: z.array(z.string()).length(4), answer_index: z.number().int().min(0).max(3), explanation: z.string(),
  })).min(5).max(8),
  journey: z.array(z.object({
    step: z.number().int(), title: z.string(), question: z.string(),
    route: z.enum(["explore", "figures", "debate", "timeline", "simulate", "civilizations"]),
  })).min(3).max(6),
  classroom: z.object({ discussion_question: z.string(), activity: z.string(), project_prompt: z.string(), teacher_note: z.string() }),
  uncertainties: z.array(z.object({ claim: z.string(), note: z.string() })).max(8),
  visuals: z.array(z.object({ concept: z.string(), category: z.string(), era: z.string().optional(), query: z.string(), role: z.string(), caption: z.string() })).max(8),
});

export const generateSchoolPack = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => SchoolPackInput.parse(d))
  .handler(async ({ data }) => {
    const system = `You are HistoryVerse School Studio, a rigorous history educator and research historian.
Create one classroom-ready learning pack for the exact topic and learner level.

NON-NEGOTIABLE ACCURACY RULES:
- Never invent a fact, quotation, statistic, date, source, URL, scholar, interpretation, or certainty.
- Separate established historical fact from scholarly interpretation, uncertainty, and counterfactual speculation.
- If a requested comparison is not genuinely useful, set comparison to null.
- Quiz questions must be answerable from facts stated inside this same pack. No trick questions.
- answer_index is zero-based and must exactly match the correct option.
- The teacher note must tell teachers where interpretation or uncertainty exists.
- Do not claim curriculum-board alignment, grade improvement, school adoption, or learning outcomes.
- Use age-appropriate language without dumbing down the history.
- Prefer primary sources, museums, archives, universities, major scholarly/reference institutions, and reputable publishers.
- You have Google Search grounding available. Use it before making source-dependent claims.

Return ONLY one valid JSON object, no markdown fences, with exactly these keys:
{
  "title":"...",
  "provocative_title":"...",
  "short_summary":"...",
  "quick_read":"...",
  "key_ideas":[{"title":"...","explanation":"...","evidence":"what evidence supports this idea"}],
  "timeline":[{"date":"...","event":"...","why_it_matters":"..."}],
  "comparison": {"title":"...","left_label":"...","right_label":"...","rows":[{"dimension":"...","left":"...","right":"...","takeaway":"..."}]} | null,
  "today_i_learned":{"headline":"...","text":"..."},
  "quiz":[{"question":"...","options":["A","B","C","D"],"answer_index":0,"explanation":"..."}],
  "journey":[{"step":1,"title":"...","question":"a complete follow-up question","route":"explore|figures|debate|timeline|simulate|civilizations"}],
  "classroom":{"discussion_question":"...","activity":"...","project_prompt":"...","teacher_note":"..."},
  "uncertainties":[{"claim":"...","note":"..."}],
  "visuals":[{"concept":"specific real historical subject","category":"portrait|map|battle|architecture|artifact|manuscript|sculpture|painting|daily-life|landscape|aftermath|technology","era":"...","query":"precise Wikimedia Commons search phrase","role":"context|event|development|consequence","caption":"..."}]
}
Do NOT include a sources key: verified source URLs will be attached from grounding metadata by the server.`;

    const user = `TOPIC: ${data.topic}\nLEARNER LEVEL: ${data.grade}\nLEARNING GOAL: ${data.goal}\nDIFFICULTY: ${data.difficulty}\nCreate the complete grounded school learning pack.`;

    const response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey() },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.2, responseMimeType: "text/plain" },
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      if (response.status === 429) throw new Error("The archive is busy — please retry in a moment.");
      throw new Error(`School Studio generation failed (${response.status}): ${detail.slice(0, 180)}`);
    }

    const payload = await response.json() as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
        groundingMetadata?: { groundingChunks?: GroundingChunk[] };
      }>;
    };
    const candidate = payload.candidates?.[0];
    const text = candidate?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const parsed = PackSchema.parse(extractJson(text));

    const groundedSources = (candidate?.groundingMetadata?.groundingChunks ?? [])
      .map((chunk) => ({ title: chunk.web?.title?.trim() || "Verified web source", url: chunk.web?.uri?.trim() || "" }))
      .filter((s) => /^https?:\/\//i.test(s.url))
      .filter((s, i, arr) => arr.findIndex((x) => x.url === s.url) === i)
      .slice(0, 10)
      .map((s) => ({ ...s, supports: `Grounding source used to verify claims in this ${data.topic} learning pack.` }));

    if (groundedSources.length === 0) {
      throw new Error("HistoryVerse could not verify sources for this lesson. Please retry rather than using an ungrounded pack.");
    }

    return {
      id: crypto.randomUUID(),
      topic: data.topic,
      grade: data.grade,
      goal: data.goal,
      ...parsed,
      sources: groundedSources,
    } satisfies SchoolLearningPack;
  });

const SharePackInput = z.object({
  pack: z.object({
    id: z.string().uuid(), topic: z.string(), grade: z.string(), goal: z.string(), title: z.string(),
    provocative_title: z.string(), short_summary: z.string(), quick_read: z.string(),
    key_ideas: z.array(z.any()), timeline: z.array(z.any()), comparison: z.any().nullable(), today_i_learned: z.any(),
    quiz: z.array(z.any()), journey: z.array(z.any()), classroom: z.any(), uncertainties: z.array(z.any()), visuals: z.array(z.any()), sources: z.array(z.any()),
  }),
});

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 58).replace(/^-|-$/g, "");
}

export const shareSchoolPack = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => SharePackInput.parse(d))
  .handler(async ({ data, context }) => {
    const base = slugify(data.pack.title) || "school-lesson";
    const slug = `${base}-${Math.random().toString(36).slice(2, 7)}`;
    const { data: row, error } = await context.supabase.from("shared_reports").insert({
      user_id: context.userId,
      slug,
      kind: "project",
      source_id: data.pack.id,
      title: data.pack.title,
      summary: data.pack.short_summary,
      payload: { schoolPack: data.pack },
    }).select("slug").single();
    if (error) throw error;
    return { slug: row.slug };
  });