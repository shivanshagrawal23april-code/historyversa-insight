import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const DEFAULT_MODEL = "gemini-2.5-flash";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";

const PitchChatInput = z.object({
  mode: z.enum(["explorer", "figure", "debate"]),
  experience: z.enum(["reality", "debate", "what-if"]).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(4000),
  answerDepth: z.enum(["quick", "deep"]).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(12000) })).max(12).optional(),
});

function normalizeKey(raw: string | undefined) {
  let value = raw?.trim() ?? "";
  value = value.replace(/^GEMINI_API_KEY\s*=\s*/i, "");
  return value.replace(/^["']|["']$/g, "").trim();
}

function geminiKey() {
  const candidates = [normalizeKey(process.env.GEMINI_API_KEY), normalizeKey(process.env.history)].filter(Boolean);
  const key = candidates.find((value) => value.startsWith("AIza")) ?? candidates[0];
  if (!key || !key.startsWith("AIza")) throw new Error("HistoryVerse AI is not configured.");
  return key;
}

function systemPrompt(input: z.infer<typeof PitchChatInput>) {
  const language = /[\u0900-\u097F]/.test(input.message) ? "Hindi" : "English";
  const depth = input.answerDepth === "quick" ? "concise, roughly 150–300 words" : "substantive but focused, normally 600–1,100 words";
  const base = `You are HistoryVerse, a rigorous and engaging research historian. Answer the user's exact question directly.\n\nRules:\n- Write in ${language}.\n- Be ${depth}.\n- Start with the answer, not generic background.\n- Use concrete dates, people, places and causal mechanisms when relevant.\n- Distinguish established fact from interpretation and counterfactual inference.\n- Never invent quotations, sources, URLs, statistics or certainty.\n- If the question contains a false premise, correct it briefly and answer.\n- Use readable markdown.\n- Never mention authentication, Supabase, databases, schema caches, infrastructure or internal errors.`;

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

type GeminiPayload = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string; title?: string } }> };
  }>;
};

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
    generationConfig: { temperature: 0.3, maxOutputTokens: input.answerDepth === "quick" ? 1200 : 4200 },
  };

  const response = await fetch(`${GEMINI_API}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey() },
    body: JSON.stringify(body),
  });
  return { response, model };
}

async function generate(input: z.infer<typeof PitchChatInput>) {
  let lastStatus = 0;
  let lastDetail = "";

  // First try grounded search, then retry without the optional search tool. A final
  // retry handles transient 429/5xx responses without involving any database.
  for (const useSearch of [true, false, false]) {
    const { response, model } = await requestGemini(input, useSearch);
    lastStatus = response.status;
    if (response.ok) {
      const payload = await response.json() as GeminiPayload;
      const candidate = payload.candidates?.[0];
      let reply = candidate?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
      if (!reply) continue;

      const grounded = (candidate?.groundingMetadata?.groundingChunks ?? [])
        .map((chunk) => ({ url: chunk.web?.uri?.trim() ?? "", title: chunk.web?.title?.trim() ?? "" }))
        .filter((source) => /^https?:\/\//i.test(source.url))
        .filter((source, index, all) => all.findIndex((other) => other.url === source.url) === index)
        .slice(0, 6);

      if (grounded.length && !/\n#{1,4}\s*Sources\b/i.test(reply)) {
        reply += `\n\n### Verified sources\n${grounded.map((source) => `- [${(source.title || source.url).replace(/[\[\]()]/g, "")}](${source.url})`).join("\n")}`;
      }
      return { reply, model };
    }

    lastDetail = (await response.text().catch(() => "")).slice(0, 180);
    if (response.status !== 400 && response.status !== 429 && response.status < 500) break;
    if (response.status === 429 || response.status >= 500) await new Promise((resolve) => setTimeout(resolve, 450));
  }

  throw new Error(`HistoryVerse AI could not answer this request (${lastStatus || "network"})${lastDetail ? `: ${lastDetail}` : ""}`);
}

/**
 * Pitch-safe Q&A. It deliberately has no Supabase/database dependency, so a table,
 * RLS, Auth, schema-cache or stale-project failure can never block the answer path.
 */
export const sendPitchChat = createServerFn({ method: "POST" })
  .validator((data) => PitchChatInput.parse(data))
  .handler(async ({ data }) => generate(data));
