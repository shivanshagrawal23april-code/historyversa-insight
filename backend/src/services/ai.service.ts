import { env } from "../env.js";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const MODE_DIRECTIVES: Record<string, string> = {
  STUDENT:
    "Adapt for a student learner. Explain terminology, provide clear structure, and highlight foundational concepts. Keep answers focused and educational.",
  RESEARCH:
    "Adapt for an academic researcher. Prioritize precision, source-awareness, comparative analysis, and structured sections (Context, Key Figures, Timeline, Comparisons, Further Reading). Hedge on contested claims and note historiographical debate where relevant.",
  EXPLORER:
    "Adapt for a curious explorer. Balance narrative flow with useful structure. Surface interesting connections across regions, eras, and disciplines.",
};

const BASE_SYSTEM = `You are HistoryVersa's AI Historian — a research-grade assistant for historical inquiry.

Guidelines:
- Ground responses in established historiography. Distinguish evidence from interpretation.
- Prefer structured markdown with clear headings, bullet lists, and tables when comparing.
- Cite named primary and secondary sources when appropriate (author, work, approximate date).
- Never fabricate specific quotes, exact dates, or attributions. Hedge when uncertain.
- When asked about a region, era, or figure, surface connected entities (people, places, events, ideas).
- Encourage further inquiry with 2-3 well-scoped follow-up questions at the end.`;

export function systemPromptFor(mode: string): string {
  return `${BASE_SYSTEM}\n\nMode: ${mode}\n${MODE_DIRECTIVES[mode] ?? ""}`.trim();
}

export async function* streamChatCompletion(
  messages: ChatMessage[],
): AsyncGenerator<string, void, unknown> {
  if (!env.LOVABLE_API_KEY) {
    yield "The AI Historian is not yet configured on this server. Set `LOVABLE_API_KEY` in the backend environment to enable live responses.";
    return;
  }

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": env.LOVABLE_API_KEY,
    },
    body: JSON.stringify({
      model: env.LOVABLE_AI_MODEL,
      messages,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => "");
    throw new Error(`gateway_${response.status}: ${text.slice(0, 200)}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch {
        // skip malformed line
      }
    }
  }
}
