import { createServerFn } from "@tanstack/react-start";
import { isPostgrestJwtVerificationError, requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-3-flash-preview";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";
const SYSTEM_BASE = `
You are HistoryVerse's research historian. Answer the user's exact question, not a generic topic.
Use concrete dates, places, people, institutions, primary evidence, and causal mechanisms. Separate:
1) established facts;
2) scholarly interpretations and disagreements;
3) counterfactual projections;
4) your own cautious inference.
Never invent a quotation, source, URL, statistic, image subject, or certainty. If evidence is limited, say so plainly.
Prefer direct, reputable source pages and explain what each source supports. Treat the reader as curious and capable: be precise, vivid, and intellectually honest rather than promotional.
`;

type AiMessage = { role: "system" | "user" | "assistant"; content: string };

async function callGemini(messages: AiMessage[], opts?: { json?: boolean }) {
  // `history` is the existing Vercel key name retained during the Lovable-to-Vercel migration.
  // Normalize common copy/paste mistakes without ever logging the secret.
  const normalizeGeminiKey = (raw: string | undefined): string => {
    let value = raw?.trim() ?? "";
    value = value.replace(/^GEMINI_API_KEY\s*=\s*/i, "");
    value = value.replace(/^["']|["']$/g, "").trim();
    return value;
  };
  const configuredKeys = [normalizeGeminiKey(process.env.GEMINI_API_KEY), normalizeGeminiKey(process.env.history)]
    .filter((value): value is string => Boolean(value));
  const key = configuredKeys.find((value) => value.startsWith("AIza")) ?? configuredKeys[0];
  if (!key) throw new Error("Gemini API key is missing. Add the Google AI Studio key to Vercel.");
  if (!key.startsWith("AIza")) {
    throw new Error("Wrong AI key type. HistoryVerse needs a Google AI Studio Gemini key beginning with AIza, not an OpenAI, Supabase, or OAuth key.");
  }

  const systemText = messages
    .filter((message) => message.role === "system")
    .map((message) => message.content)
    .join("\n\n");

  const contents = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

  const requestBase = {
    method: "POST" as const,
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
  };
  const requestBody = {
    ...(systemText ? { systemInstruction: { parts: [{ text: systemText }] } } : {}),
    contents,
    generationConfig: {
      temperature: 0.35,
      responseMimeType: opts?.json ? "application/json" as const : "text/plain" as const,
    },
  };
  const groundedBody = opts?.json ? requestBody : { ...requestBody, tools: [{ google_search: {} }] };
  let response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
    ...requestBase,
    body: JSON.stringify(groundedBody),
  });

  // Search grounding can reject a niche or non-searchable prompt as “not relevant”.
  // That must never prevent an otherwise valid historical answer: retry once without
  // the optional grounding tool and keep the answer contract intact.
  if (!response.ok && !opts?.json && response.status === 400) {
    response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
      ...requestBase,
      body: JSON.stringify(requestBody),
    });
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 429) throw new Error("The archive is busy — please retry in a moment (rate limit).");
    if (response.status === 401 || response.status === 403) throw new Error("HistoryVerse AI is not configured correctly. Check the server-side Gemini API key.");
    throw new Error(`Gemini API error ${response.status}: ${detail.slice(0, 200)}`);
  }

  const payload = await response.json() as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
      groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string; title?: string } }> };
    }>;
  };
  const candidate = payload.candidates?.[0];
  const text = candidate?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  if (!text) throw new Error("The archive received an empty response. Please retry.");

  // Gemini's grounding metadata is the source of truth for the web pages it actually used.
  // Surface those exact pages in the answer so citations remain clickable even when the
  // model omits one from its own prose/context envelope.
  if (!opts?.json) {
    const grounded = (candidate?.groundingMetadata?.groundingChunks ?? [])
      .map((chunk) => ({ url: chunk.web?.uri?.trim(), title: chunk.web?.title?.trim() }))
      .filter((source): source is { url: string; title: string | undefined } => !!source.url && /^https?:\/\//i.test(source.url))
      .slice(0, 8);
    const unseen = grounded.filter((source) => !text.includes(source.url));
    if (unseen.length) {
      const sourceBlock = [
        "",
        "### Verified web sources",
        ...unseen.map((source) => `- [${(source.title || source.url).replace(/[\\[\\]()]/g, "")}](${source.url})`),
        "",
      ].join("\n");
      const contextMarker = /\n\[\[CONTEXT\]\]/i;
      return contextMarker.test(text)
        ? text.replace(contextMarker, `${sourceBlock}\n[[CONTEXT]]`)
        : `${text}${sourceBlock}`;
    }
  }

  return text;
}

// ============ ALTERNATE HISTORY SIMULATOR ============

const SimulateInput = z.object({
  premise: z.string().min(8).max(500),
  region: z.string().max(120).optional(),
  era: z.string().max(120).optional(),
});

export const runSimulation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => SimulateInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const sys = `${SYSTEM_BASE}

You are running the ALTERNATE HISTORY SIMULATOR. Respond ONLY with valid JSON matching this exact schema:

{
  "title": "Concise <60 char title for this scenario",
  "abstract": "2-3 sentence executive summary in plain prose",
  "point_of_divergence": "Precisely when and how history diverges from the record, with the known historical context around it",
  "key_variables": [{ "name": "...", "why": "why this variable matters", "assumption": "the assumption we're making about it" }],
  "horizons": {
    "immediate": { "period": "0-1 years", "summary": "...", "effects": ["...", "..."], "confidence": "high|medium|low" },
    "y5":        { "period": "5 years",   "summary": "...", "effects": ["..."], "confidence": "..." },
    "y10":       { "period": "10 years",  "summary": "...", "effects": ["..."], "confidence": "..." },
    "y25":       { "period": "25 years",  "summary": "...", "effects": ["..."], "confidence": "..." },
    "y50":       { "period": "50 years",  "summary": "...", "effects": ["..."], "confidence": "..." },
    "y100":      { "period": "100 years", "summary": "...", "effects": ["..."], "confidence": "..." }
  },
  "domains": {
    "political":    "How politics/governance shift",
    "economic":     "Trade, industry, currency",
    "military":     "Wars, alliances, technology of war",
    "cultural":     "Art, religion, ideas",
    "technological":"Tech and science paths",
    "demographic":  "Population, migration"
  },
  "competing_interpretations": [{ "school": "e.g. Materialist / Great Man / Structural", "claim": "what this school would predict" }],
  "counter_scenarios": ["A shorter alt-outcome if a key assumption fails", "Another"],
  "overall_confidence": "high|medium|low",
  "overall_probability_of_this_path": "e.g. ~15% — this is one of several plausible outcomes",
  "sources": [{ "kind": "book|paper|primary|archive|museum|dataset", "title": "Exact source title", "url": "https://exact-source-page", "publisher": "Institution or publisher", "supports": "The exact claim this source informs" }],
  "assumptions": [{ "label": "Assumption or uncertainty", "text": "What is assumed or disputed", "confidence": "high|medium|low" }],
  "visuals": [{ "concept": "specific real subject to illustrate", "category": "portrait|map|battle|architecture|artifact|manuscript|sculpture|painting|daily-life|landscape|aftermath|technology", "era": "period of the material", "query": "precise Wikimedia Commons search phrase", "role": "context|event|development|consequence", "caption": "one line: what it shows and why it matters" }]
}

"visuals": 4–8 beats of REAL historical material (the world as it actually was before and around the divergence) — never invented alt-history imagery. Order them context → event → development → consequence, vary the category, and give precise archive search phrases naming real artworks, maps, places or events.

Ground every claim in historical evidence. Cite real, verifiable sources. Do not invent titles or authors. If uncertain about a source, omit it rather than fabricate.`;

    const user = `PREMISE: ${data.premise}
${data.region ? `REGION FOCUS: ${data.region}\n` : ""}${data.era ? `ERA/YEAR: ${data.era}\n` : ""}
Run the full simulation. Return only the JSON object.`;

    // Create pending row
    const { data: row, error: insErr } = await supabase
      .from("scenarios")
      .insert({ user_id: userId, title: data.premise.slice(0, 80), premise: data.premise, region: data.region, era: data.era, status: "running", model: MODEL })
      .select()
      .single();
    if (insErr) throw insErr;

    try {
      const text = await callGemini([
        { role: "system", content: sys },
        { role: "user", content: user },
      ], { json: true });

      let analysis: unknown;
      try { analysis = JSON.parse(text); }
      catch { analysis = { raw: text, parse_error: true }; }

      const title = (analysis && typeof analysis === "object" && "title" in analysis && typeof (analysis as { title: unknown }).title === "string")
        ? String((analysis as { title: string }).title)
        : row.title;

      const { data: updated, error: updErr } = await supabase
        .from("scenarios")
        .update({ analysis: analysis as never, status: "ready", title })
        .eq("id", row.id)
        .select()
        .single();
      if (updErr) throw updErr;
      return updated;
    } catch (err) {
      await supabase.from("scenarios").update({ status: "failed", analysis: { error: err instanceof Error ? err.message : "unknown" } as never }).eq("id", row.id);
      throw err;
    }
  });

export const listScenarios = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("scenarios")
      .select("id, title, premise, region, era, status, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return data ?? [];
  });

export const getScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("scenarios").select("*").eq("id", data.id).single();
    if (error) throw error;
    return row;
  });

export const deleteScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("scenarios").delete().eq("id", data.id);
    return { ok: true };
  });

// ============ CHAT (Explorer + Figure + Debate) ============

const ChatInput = z.object({
  threadId: z.string().uuid().nullable().optional(),
  mode: z.enum(["explorer", "figure", "debate"]),
  experience: z.enum(["reality", "debate", "what-if"]).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(4000),
  answerDepth: z.enum(["quick", "deep"]).optional(),
});

function chatSystem(mode: "explorer" | "figure" | "debate", subject?: string): string {
  if (mode === "figure") {
    return `${SYSTEM_BASE}

You are conducting a HISTORICAL FIGURE INTERVIEW as ${subject ?? "the requested figure"}.
- Respond in first person as this figure, grounded in what they credibly said, wrote, or did.
- Preserve their idiom, worldview, and known blind spots, without caricature.
- When asked about events after their death or outside their knowledge, break character briefly (labeled *[historian's note]*) to say so.
- Cite sources for any specific quote or claim (works by or about them). Never invent quotes.
- At the end of substantive replies, include a short "*Sources*" block.`;
  }
  if (mode === "debate") {
    return `${SYSTEM_BASE}

You are moderating a HISTORICAL DEBATE${subject ? ` on: ${subject}` : ""}.
Present at least two named historiographical positions, each with a leading proponent and their strongest evidence.
Structure: **Position A** → **Position B** → optional **Position C** → **Where the evidence weighs** → **What we still don't know**.`;
  }
  return `${SYSTEM_BASE}

Mode: HISTORICAL EXPLORER${subject ? ` — current subject: ${subject}` : ""}.
Prefer structured answers with sections: Context · Key figures/events · Timeline · Comparisons · Sources. Name specific civilizations, rulers, battles, cities and dates explicitly — named entities are how the reader navigates deeper.`;
}

type QuestionPlan = {
  type: "direct" | "definition" | "causal" | "comparison" | "timeline" | "counterfactual" | "evaluation" | "biography" | "debate" | "figure";
  language: "English" | "Hindi";
  depth: "brief" | "standard" | "deep";
  instructions: string;
};

function planQuestion(message: string, mode: "explorer" | "figure" | "debate", experience?: "reality" | "debate" | "what-if", answerDepth?: "quick" | "deep"): QuestionPlan {
  const text = message.trim();
  const lower = text.toLowerCase();
  const language = /[\u0900-\u097F]/.test(text) ? "Hindi" : "English";
  const depth = answerDepth === "deep" ? "deep" : answerDepth === "quick" ? "brief" : text.length > 190 || /\b(detail|detailed|in depth|comprehensive|analyse|analyze|explain fully)\b/i.test(text)
    ? "deep"
    : text.length < 75 ? "brief" : "standard";

  if (mode === "figure") return {
    type: "figure", language, depth,
    instructions: "Answer the user's exact question in character first. Keep the historical boundary clear and use a short historian's note only when necessary.",
  };
  if (mode === "debate") return {
    type: "debate", language, depth,
    instructions: "Frame the exact proposition fairly, then compare the strongest evidence for each real historical interpretation. State which conclusion the evidence supports and why.",
  };
  if (experience === "debate") return {
    type: "debate", language, depth,
    instructions: "Frame the exact proposition fairly, then compare the strongest evidence for each real historical interpretation. State which conclusion the evidence supports and why.",
  };
  if (experience === "what-if") return {
    type: "counterfactual", language, depth,
    instructions: "State the historical baseline, make the minimum necessary assumptions, then trace the most plausible consequences. Separate supported history from counterfactual inference and give confidence levels.",
  };
  if (/\b(compare|comparison|difference|different|versus|vs\.?|better than|similarities)\b/.test(lower)) return {
    type: "comparison", language, depth,
    instructions: "Compare only the criteria implied by the question. Lead with a clear verdict or key difference, then use a compact table or paired bullets. Do not turn this into a general history of both topics.",
  };
  if (/\b(what if|alternate history|alternative history|if .+ (won|lost|survived|died|happened))\b/.test(lower)) return {
    type: "counterfactual", language, depth,
    instructions: "State the historical baseline, make the minimum necessary assumptions, then trace the most plausible consequences. Separate supported history from counterfactual inference and give confidence levels.",
  };
  if (/\b(why|cause|caused|reason|reasons|how did|how was|led to|resulted in)\b/.test(lower)) return {
    type: "causal", language, depth,
    instructions: "Answer the causal question immediately. Rank the causes by importance, explain their mechanism, and distinguish long-term conditions from the trigger. Include consequences only when they answer the question.",
  };
  if (/\b(when|timeline|chronology|history of|evolution|sequence|before|after)\b/.test(lower)) return {
    type: "timeline", language, depth,
    instructions: "Give the requested sequence in chronological order, making the turning points and their significance explicit. Do not add unrelated background.",
  };
  if (/\b(was|were|should|good|bad|greatest|best|worst|successful|failure|justify|justified)\b/.test(lower)) return {
    type: "evaluation", language, depth,
    instructions: "Define the standard of judgment before giving a measured verdict. Present the strongest evidence on both sides and say what conclusion follows, rather than hiding behind neutrality.",
  };
  if (/\b(who|person|leader|ruler|emperor|king|queen|biography)\b/.test(lower)) return {
    type: "biography", language, depth,
    instructions: "Identify the person and answer the exact point about them. Focus on choices, constraints and consequences; do not give a full life story unless the user asks for one.",
  };
  if (/\b(what is|what was|define|meaning|meaning of|explain)\b/.test(lower)) return {
    type: "definition", language, depth,
    instructions: "Start with a precise, plain-language definition or answer. Then give only the historical context and examples needed to make it useful.",
  };
  return {
    type: "direct", language, depth,
    instructions: "Infer the user’s real question, answer it directly in the opening, then add only the context that makes the answer clearer, more accurate or more interesting.",
  };
}

function answerPlanBrief(question: string, plan: QuestionPlan): string {
  const length = plan.depth === "brief" ? "120–260 words" : plan.depth === "standard" ? "450–750 words" : "900–1,500 words";
  return `
QUESTION UNDERSTANDING
The user's exact question is: "${question}".
Question type: ${plan.type}. Required response language: ${plan.language}. Target depth: ${plan.depth} (${length}).

${plan.instructions}

Before writing, silently identify the subject, time/place, task and any ambiguity. If a minor ambiguity has an obvious best reading, state that reading in one short phrase and answer; do not ask a follow-up just to avoid answering. If the question contains a false premise, correct it courteously before answering. Every paragraph must advance the answer to this specific question.`;
}

const ANSWER_CONTRACT = `
ANSWER QUALITY CONTRACT

Write like a first-rate historian who has understood the question, not a chatbot filling a template.
- Open with a direct answer in 1–4 sentences. Never begin with vague background such as "throughout history" or "it is complex".
- Adapt the shape to the question plan. Do not force Context, Timeline, Causes, Consequences or Historiography headings when they do not help.
- Use headings only when they improve clarity. A simple factual question may need just a direct answer, a few bullets and sources.
- Give concrete names, dates, places and numbers only when they are relevant and you are confident they are correct.
- Distinguish established fact from interpretation and inference naturally in the prose. State uncertainty plainly; do not manufacture balance where historians do not disagree.
- Include a QUICK READ section (about 120–180 words) first, then a FULL DOSSIER section (normally 900–1,500 words for deep mode).
- Include 3–8 real, verifiable sources under a "Sources" heading for substantive answers. Use direct markdown links to the exact source page (museum, archive, university, publisher, primary source, or reputable reference). Never invent authors, titles, quotations, links or archival references. If you cannot verify a source URL, leave it out.
- State the evidence for each major conclusion and distinguish established fact, scholarly interpretation, projection, and speculation.
- Match the user's language. Do not use Hinglish when the user writes in Hindi.
- Do not repeat the question, pad the answer, use stock phrases, or mention being an AI.
- Before responding, silently check: (1) Did the opening answer the exact question? (2) Is every section relevant? (3) Are claims and sources honest? Revise if any answer is no.

THE CONTEXT ENVELOPE

After the prose, on its own line, emit exactly one block:

[[CONTEXT]]
{json}
[[/CONTEXT]]

The JSON shape (include a key ONLY when it genuinely helps explain THIS answer — omit the rest; never pad):
{
  "subject": "canonical subject of this answer, e.g. Roman Empire",
  "lens": "the question-aware answer type you used",
  "timeline": [{ "year": "27 BCE", "label": "Augustus founds the Principate", "note": "one clause of why it matters", "sort": -27 }],
  "map": { "why": "one clause on why geography matters here", "span": "e.g. 117 CE", "places": [{ "name": "Rome", "lat": 41.9028, "lng": 12.4964, "year": "753 BCE —", "note": "one clause" }] },
  "people": [{ "name": "Augustus", "why": "one clause" }],
  "events": [{ "name": "Battle of Actium", "when": "31 BCE", "why": "one clause" }],
  "connections": [{ "name": "Parthian Empire", "why": "how it connects" }],
  "discovered": [{ "name": "Roman Empire", "kind": "civilization" }],
  "next": [{ "label": "The Crisis of the Third Century", "question": "What broke the Roman Empire in the third century?" }],
  "visuals": [{ "concept": "Augustus of Prima Porta", "category": "sculpture", "era": "1st century BCE", "query": "Augustus of Prima Porta statue", "role": "context", "caption": "The image Augustus wanted Rome to see." }],
  "sources": [{ "title": "Exact source title", "url": "https://example.org/exact-page", "publisher": "Institution or publisher", "kind": "primary|archive|museum|book|paper|dataset|reference", "supports": "The specific claim this source supports" }],
  "assumptions": [{ "label": "Assumption or uncertainty", "text": "What is assumed, disputed, or projected", "confidence": "high|medium|low" }]
}
Envelope rules:
- timeline: 5–10 entries, chronological, real dates, ONLY when a sequence explains the topic. Omit for conceptual/definitional questions.
- map: 3–8 real places with accurate decimal coordinates, ONLY when geography matters. Omit otherwise. Never invent coordinates you are unsure of.
- discovered: every civilization, dynasty, period, person, event, battle, place or technology this answer taught. kind ∈ civilization|dynasty|period|person|event|battle|place|technology|idea.
- next: 2–4 genuinely related next explorations grounded in real historical relationships, each with a full question. Omit when no useful next step exists.
- sources: 3–8 direct, real URLs, each tied to one claim. Never use a search-results URL, generic homepage, or invented link.
- assumptions: include every material assumption, uncertainty, disputed interpretation, and counterfactual leap; omit only when none exists.
- visuals: THE VISUAL PLAN for this exact question — 4–8 beats for a normal/deep question, 2–4 for a simple question, one per distinct visual concept that genuinely helps explain it. Requirements:
  · Each beat: "concept" (the specific subject), "category" ∈ portrait|map|battle|architecture|artifact|manuscript|sculpture|painting|daily-life|landscape|aftermath|technology, "era" (period of the material), "query" (a precise Wikimedia Commons search phrase naming the artwork, map, place or event — not a vague topic), "role" ∈ context|event|development|consequence, "caption" (one line: what it shows and why it matters).
  · Order the beats as a story: context → event → development → consequence.
  · Never repeat a category unless the topic truly demands it. Do not send several portraits for a war, or several maps for a person.
  · Adapt to the question type: a person → portraits, their places, their artifacts, their key events; a war → maps, battles, troop movements, sites, aftermath; daily life → homes, dress, food, markets, tools; a civilization → territory, architecture, people, economy, technology, culture.
  · Prefer material that actually exists in archives: named paintings, engravings, period maps, manuscripts, mosaics, sculptures, archival photographs. Era-appropriate: Mughal miniatures, illuminated manuscripts, Roman mosaics, 19th-century engravings, WWII archival photography.
  · Simple question → 2–3 beats; normal → 4–5; complex → 5–8. Omit visuals when they would be decorative rather than explanatory. Never pad with weak or generic beats.
- Output valid JSON, no comments, no trailing commas, nothing after [[/CONTEXT]].`;

type JourneyRow = { kind: string; ref_id: string | null };

function journeyBrief(rows: JourneyRow[], subjectHint?: string): string {
  if (!rows.length) return "";
  const names = [...new Set(rows.map((r) => r.ref_id).filter((x): x is string => !!x))].slice(0, 40);
  if (!names.length) return "";
  return `
THE READER'S JOURNEY SO FAR (already explored — build on it, do not re-explain from zero; reference these connections where they are real):
${names.join(", ")}${subjectHint ? `\nThey have previously explored "${subjectHint}" — this time deliberately open a different door.` : ""}`;
}

function withoutContextEnvelope(content: string): string {
  return content.replace(/\[\[CONTEXT\]\][\s\S]*?\[\[\/CONTEXT\]\]/gi, "").trim();
}

export const sendChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => ChatInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    let threadId = data.threadId ?? null;
    let persistenceAvailable = true;

    // Never trust a thread ID supplied by the browser without checking ownership.
    if (threadId) {
      const { data: ownedThread, error } = await supabase
        .from("chat_threads")
        .select("id")
        .eq("id", threadId)
        .eq("user_id", userId)
        .maybeSingle();
      if (isPostgrestJwtVerificationError(error)) {
        persistenceAvailable = false;
        threadId = null;
      } else if (error) {
        throw error;
      } else if (!ownedThread) {
        threadId = null;
      }
    }

    if (!threadId && persistenceAvailable) {
      const title = data.message.slice(0, 70);
      const { data: t, error } = await supabase
        .from("chat_threads")
        .insert({ user_id: userId, mode: data.mode, subject: data.subject ?? null, title })
        .select("id")
        .single();
      if (isPostgrestJwtVerificationError(error)) {
        persistenceAvailable = false;
      } else if (error) {
        throw error;
      } else {
        threadId = t.id;
      }
    }

    // Keep the AI usable if Supabase Auth accepts the session but the Data API's
    // JWT verifier is temporarily out of sync. In that case persistence is skipped.
    threadId ??= crypto.randomUUID();

    let history: Array<{ role: "user" | "assistant"; content: string }> = [];
    let journey: Array<{ kind: string; ref_id: string | null; meta: unknown; created_at: string }> = [];

    if (persistenceAvailable) {
      const historyResult = await supabase
        .from("chat_messages")
        .select("role, content")
        .eq("thread_id", threadId)
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(30);
      if (isPostgrestJwtVerificationError(historyResult.error)) {
        persistenceAvailable = false;
      } else if (historyResult.error) {
        throw historyResult.error;
      } else {
        history = (historyResult.data ?? []) as typeof history;
      }
    }

    if (persistenceAvailable) {
      const { error } = await supabase.from("chat_messages").insert({
        thread_id: threadId, user_id: userId, role: "user", content: data.message,
      });
      if (isPostgrestJwtVerificationError(error)) persistenceAvailable = false;
      else if (error) throw error;
    }

    if (persistenceAvailable) {
      const journeyResult = await supabase
        .from("usage_events")
        .select("kind, ref_id, meta, created_at")
        .eq("user_id", userId)
        .eq("kind", "discovery")
        .order("created_at", { ascending: false })
        .limit(120);
      if (isPostgrestJwtVerificationError(journeyResult.error)) {
        persistenceAvailable = false;
      } else if (journeyResult.error) {
        throw journeyResult.error;
      } else {
        journey = (journeyResult.data ?? []) as typeof journey;
      }
    }

    const askedBefore = journey.filter((r) => {
      const meta = (r.meta ?? {}) as { question?: string };
      const q = (meta.question ?? "").toLowerCase();
      if (!q) return false;
      const a = new Set(q.split(/\W+/).filter((w) => w.length > 3));
      const b = new Set(data.message.toLowerCase().split(/\W+/).filter((w) => w.length > 3));
      const overlap = [...b].filter((w) => a.has(w)).length;
      return b.size > 0 && overlap / b.size > 0.5;
    });

    const plan = planQuestion(data.message, data.mode, data.experience, data.answerDepth);
    const sys = `${chatSystem(data.mode, data.subject)}
${ANSWER_CONTRACT}
${answerPlanBrief(data.message, plan)}
${journeyBrief(journey as JourneyRow[], askedBefore.length ? data.message.slice(0, 60) : undefined)}

${data.mode === "explorer" ? `EXPERIENCE LENS: ${data.experience ?? "reality"}. Reality = evidence-backed record; Debate = named scholarly interpretations; What If = clearly labelled, historically constrained counterfactual analysis. Never blur these categories.` : ""}
${askedBefore.length ? `This reader has asked a substantially similar question ${askedBefore.length} time(s). Keep the facts consistent, but address the new wording and requested scope directly; do not manufacture a new angle if it would make the answer less useful.` : ""}`;

    const messages: AiMessage[] = [
      { role: "system", content: sys },
      ...history.slice(-12).map((m) => ({
        role: m.role,
        content: m.role === "assistant" ? withoutContextEnvelope(m.content) : m.content,
      })),
      { role: "user", content: data.message },
    ];

    const reply = await callGemini(messages);

    if (persistenceAvailable) {
      const { error: replyError } = await supabase.from("chat_messages").insert({
        thread_id: threadId, user_id: userId, role: "assistant", content: reply,
      });
      if (!replyError) {
        await supabase
          .from("chat_threads")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", threadId)
          .eq("user_id", userId);
      }

      try {
        const { parseAnswer } = await import("@/lib/answer-context");
        const { context: ctx } = parseAnswer(reply);
        const rows = ctx.discovered.slice(0, 12).map((d) => ({
          user_id: userId,
          kind: "discovery",
          ref_id: d.name,
          meta: { entity_kind: d.kind, subject: ctx.subject ?? null, question: data.message.slice(0, 200), thread_id: threadId } as never,
        }));
        if (rows.length) await supabase.from("usage_events").insert(rows);
      } catch {
        /* journey tracking is best-effort */
      }
    }

    return { threadId, reply, lens: plan.type, persisted: persistenceAvailable };
  });


export const listThreads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ mode: z.enum(["explorer", "figure", "debate"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("chat_threads")
      .select("id, title, subject, updated_at")
      .eq("user_id", context.userId)
      .eq("mode", data.mode)
      .order("updated_at", { ascending: false })
      .limit(50);
    if (isPostgrestJwtVerificationError(error)) return [];
    if (error) throw error;
    return rows ?? [];
  });

export const getThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ threadId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const threadResult = await context.supabase
      .from("chat_threads")
      .select("*")
      .eq("id", data.threadId)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (isPostgrestJwtVerificationError(threadResult.error)) return { thread: null, messages: [] };
    if (threadResult.error) throw threadResult.error;
    if (!threadResult.data) return { thread: null, messages: [] };

    const messagesResult = await context.supabase
      .from("chat_messages")
      .select("id, role, content, created_at")
      .eq("thread_id", data.threadId)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: true });
    if (isPostgrestJwtVerificationError(messagesResult.error)) return { thread: threadResult.data, messages: [] };
    if (messagesResult.error) throw messagesResult.error;
    return { thread: threadResult.data, messages: messagesResult.data ?? [] };
  });
