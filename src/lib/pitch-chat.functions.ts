import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getGeminiApiKey } from "@/lib/gemini-config";

const DEFAULT_MODEL = "gemini-3-flash-preview";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";

const PitchChatInput = z.object({
  mode: z.enum(["explorer", "figure", "debate"]),
  experience: z.enum(["reality", "debate", "what-if"]).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(4000),
  answerDepth: z.enum(["quick", "deep"]).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(12000) })).max(12).optional(),
});

function systemPrompt(input: z.infer<typeof PitchChatInput>) {
  const language = /[\u0900-\u097F]/.test(input.message) ? "Hindi" : "English";
  const depth = input.answerDepth === "quick" ? "concise, roughly 150–300 words" : "substantive but focused, normally 600–1,100 words";
  const base = `You are HistoryVerse, a rigorous and engaging research historian. Answer the user's exact question directly.\n\nRules:\n- Write in ${language}.\n- Be ${depth}.\n- Start with the answer, not generic background.\n- Use concrete dates, people, places and causal mechanisms when relevant.\n- Distinguish established fact from interpretation and counterfactual inference.\n- Never invent quotations, sources, URLs, statistics or certainty.\n- If the question contains a false premise, correct it briefly and answer.\n- Write at the standard of a world-class historical magazine or museum catalogue: exact, dramatic, deeply intelligent, and never generic.
- Every paragraph must earn its place. Lead with a sharp claim; then show the concrete historical mechanism, person, decision, place, or date that proves it. Vary sentence length and use memorable but factual phrasing.
- Never pad with school-essay phrases such as "it is important to note", "in conclusion", "this shows that", or empty adjectives. Do not sound like a chatbot, textbook summary, or generic AI answer.
- Turn names, dates, rulers, cities, battles, objects, and documents into miniature visual moments—but never invent a scene, quote, or factual detail.
- Never mention authentication, Supabase, databases, schema caches, infrastructure or internal errors.
- The answer is visual-first: the visual story plates carry the first reading experience. Keep the visible prose concise, with a short provocative # title, a 2–3 sentence Summary, a bold **Why this matters** line, and a short **Today I learned** insight. Then use clear sections such as Full story, Timeline, Evidence and uncertainty, What historians debate, and Explore this yourself.
- Put grounded citations close to the claims they support; citation markers are added by the research system, so do not invent source numbers or URLs in the prose.
- Under "Explore this yourself", give exactly 3–5 thoughtful follow-up questions, each as a markdown bullet.
- After the visible answer, append a machine-only context envelope exactly as [[CONTEXT]] followed by valid compact JSON and then [[/CONTEXT]]. Include headline (a provocative 3–7 word poster title with no colon or subtitle), summary, whyThisMatters, todayILearned, timeline (3–8 entries with year and label), next (3–5 {label,question} items), and a "visuals" array with ${input.answerDepth === "quick" ? "4–6" : "8–10"} distinct historical visual concepts for this exact inquiry, when the answer supports that many. Cover the specific people, places, events, objects and documents discussed in the answer, giving each visual a different factual purpose. For a narrow question, use fewer concepts rather than adding unrelated material. Order the concepts as visual chapters following the answer's explanation. Each visual needs concept, category, era (when known), query, role, caption, plateTitle, dateLabel, and takeaway. plateTitle must be a bold 2–6 word editorial line, never a generic heading. takeaway must be a factual museum-label line of at most 14 words. No generic praise, scene-setting, or more than one sentence.
- Think like the art director of a serious museum exhibition: if the answer introduces a ruler, leader, city, date, object, document, or battle, create a distinct visual concept around that exact subject. A ruler needs a period portrait, bust, coin, or manuscript; a city needs its architecture, plan, map, or period view; a date/event needs the document, battlefield, artifact, or contemporary work that makes it tangible. Never use a generic "ancient" illustration to stand in for a specific historical subject.
- Make the visual set multidisciplinary and non-repetitive: make every plate a visual chapter, not a decorative illustration. Prefer one powerful authentic archive-art hero, then a context map, person/place/artifact, event/document, and consequence when relevant. The hero must be period art, an object, or an archive photograph—not a generic map or document. Prefer period art, manuscripts, maps, artifacts, and museum/archive holdings. Do not repeat one subject, one artwork, one image type, or one composition. Visuals are the primary product; prose is only its research layer.
- The poster style is luxury museum editorial: purposeful negative space, a dominant authentic subject, asymmetry, refined type, and a restrained parchment/ink/burgundy/gold palette. Never describe or request a Pinterest image; use it as a visual standard while retrieving only authentic archival material.
- Each visual query must be a precise search phrase suitable for a public museum/archive image collection. Do not put image URLs, invented citations, credits, licences or generic stock-photo terms in the JSON.
- The context envelope is hidden from the reader; do not introduce or explain it in prose.
`;

  if (input.mode === "figure") {
    return `${base}\n\nHistorical figure interview mode. Speak in first person as ${input.subject ?? "the requested historical figure"}, grounded only in documented beliefs, actions and writings. Never fabricate a quotation. If asked about events beyond the figure's lifetime or knowledge, add a brief *Historian's note* and answer carefully.`;
  }
  if (input.mode === "debate" || input.experience === "debate") {
    return `${base}\n\nHistorical debate mode. Present the strongest real interpretations fairly, name proponents only when confident, compare their evidence, then state where the evidence currently weighs.`;
  }
  if (input.experience === "what-if") {
    return `${base}\n\nCounterfactual mode. State the real historical baseline first, then make the minimum necessary assumptions and trace plausible consequences. Clearly label what is fact versus projection and include confidence judgments.`;
  }
  return `${base}\n\nHistorical explorer mode. Make the answer useful to a curious learner: direct answer first, then only the context needed to understand why it matters.`;
}

type GroundingChunk = { web?: { uri?: string; title?: string } };
type GroundingSupport = { segment?: { endIndex?: number; text?: string }; groundingChunkIndices?: number[] };
type GroundingMetadata = { groundingChunks?: GroundingChunk[]; groundingSupports?: GroundingSupport[] };
type GeminiPayload = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    groundingMetadata?: GroundingMetadata;
  }>;
};

type GroundedSource = { title: string; url: string; publisher?: string; kind: string; supports: string; verification: string };

function sourceKind(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  if (/(\.gov|archives?\.|loc\.gov|nationalarchives)/.test(host)) return "Archive or public record";
  if (/(museum|metmuseum|britishmuseum|rijksmuseum)/.test(host)) return "Museum collection";
  if (/\.edu$|\.ac\./.test(host)) return "University research";
  return "Research source";
}

function isDirectPage(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.pathname !== "/" || Boolean(parsed.search || parsed.hash);
  } catch {
    return false;
  }
}

function buildSources(metadata?: GroundingMetadata): { sources: GroundedSource[]; chunkToSource: Map<number, number> } {
  const sources: GroundedSource[] = [];
  const chunkToSource = new Map<number, number>();
  for (const [index, chunk] of (metadata?.groundingChunks ?? []).entries()) {
    const url = chunk.web?.uri?.trim() ?? "";
    if (!/^https?:\/\//i.test(url) || !isDirectPage(url)) continue;
    const title = chunk.web?.title?.trim() || new URL(url).hostname.replace(/^www\./, "");
    let sourceIndex = sources.findIndex((source) => source.url === url);
    if (sourceIndex < 0) {
      if (sources.length >= 8) continue;
      sourceIndex = sources.length;
      sources.push({
        title,
        url,
        kind: sourceKind(url),
        supports: "This source was used to ground the nearby claim. Open the direct page to inspect its passage and context.",
        verification: "Direct page linked; a page or section locator was not independently verified.",
      });
    }
    chunkToSource.set(index, sourceIndex + 1);
  }
  return { sources, chunkToSource };
}

function attachResearchContext(reply: string, metadata?: GroundingMetadata) {
  const { sources, chunkToSource } = buildSources(metadata);
  let cited = reply;

  const insertions = (metadata?.groundingSupports ?? [])
    .map((support) => {
      const ids = [...new Set((support.groundingChunkIndices ?? []).map((i) => chunkToSource.get(i)).filter((i): i is number => typeof i === "number"))];
      const excerpt = support.segment?.text?.replace(/\s+/g, " ").trim();
      for (const id of ids) {
        const source = sources[id - 1];
        if (source && excerpt) source.supports = `Claim checked here: “${excerpt.slice(0, 300)}”`;
      }
      return { end: support.segment?.endIndex, marker: ids.length ? ids.map((id) => "[[" + "cite:" + id + "]]").join("") : "" };
    })
    .filter((item): item is { end: number; marker: string } => typeof item.end === "number" && item.end > 0 && Boolean(item.marker))
    .sort((a, b) => b.end - a.end);

  for (const item of insertions) {
    if (item.end <= cited.length) cited = cited.slice(0, item.end) + item.marker + cited.slice(item.end);
  }

  if (!sources.length) cited = cited.replace(/\[\[cite:\d+\]\]/g, "");
  const block = /\[\[CONTEXT\]\]\s*([\s\S]*?)(?:\[\[\/CONTEXT\]\]|$)/i;
  const match = cited.match(block);
  let context: Record<string, unknown> = {};
  if (match) {
    try { context = JSON.parse((match[1] ?? "").trim()) as Record<string, unknown>; } catch { context = {}; }
  }
  context.sources = sources;
  const envelope = "[[CONTEXT]]" + JSON.stringify(context) + "[[/CONTEXT]]";
  return match ? cited.replace(block, envelope) : cited.trimEnd() + "\n\n" + envelope;
}

async function requestGemini(input: z.infer<typeof PitchChatInput>, useSearch: boolean) {
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const history = (input.history ?? []).slice(-8).map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content.slice(0, 9000) }],
  }));

  const body = {
    systemInstruction: { parts: [{ text: systemPrompt(input) }] },
    contents: [...history, { role: "user", parts: [{ text: input.message }] }],
    ...(useSearch ? { tools: [{ google_search: {} }] } : {}),
    generationConfig: { temperature: 0.3, maxOutputTokens: input.answerDepth === "quick" ? 2400 : 6000 },
  };

  const response = await fetch(`${GEMINI_API}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": getGeminiApiKey() },
    body: JSON.stringify(body),
  });
  return { response, model };
}

async function generate(input: z.infer<typeof PitchChatInput>) {
  let lastStatus = 0;
  let lastDetail = "";

  for (const useSearch of [true, false, false]) {
    const { response, model } = await requestGemini(input, useSearch);
    lastStatus = response.status;
    if (response.ok) {
      const payload = await response.json() as GeminiPayload;
      const candidate = payload.candidates?.[0];
      let reply = candidate?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
      if (!reply) continue;

      reply = attachResearchContext(reply, candidate?.groundingMetadata);
      return { reply, model };
    }

    lastDetail = (await response.text().catch(() => "")).slice(0, 180);
    if (response.status !== 400 && response.status !== 429 && response.status < 500) break;
    if (response.status === 429 || response.status >= 500) await new Promise((resolve) => setTimeout(resolve, 450));
  }

  throw new Error(`HistoryVerse AI could not answer this request (${lastStatus || "network"})${lastDetail ? `: ${lastDetail}` : ""}`);
}

export const sendPitchChat = createServerFn({ method: "POST" })
  .validator((data) => PitchChatInput.parse(data))
  .handler(async ({ data }) => generate(data));
