import { createFileRoute } from "@tanstack/react-router";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";

function geminiKey() {
  const normalize = (raw: string | undefined) => {
    let value = raw?.trim() ?? "";
    value = value.replace(/^GEMINI_API_KEY\s*=\s*/i, "");
    return value.replace(/^["']|["']$/g, "").trim();
  };
  const keys = [normalize(process.env.GEMINI_API_KEY), normalize(process.env.history)].filter(Boolean);
  return keys.find((key) => key.startsWith("AIza")) ?? keys[0] ?? "";
}

async function health() {
  const key = geminiKey();
  if (!key) return { ok: false, model: MODEL, reason: "missing-key" };
  if (!key.startsWith("AIza")) return { ok: false, model: MODEL, reason: "wrong-key-type" };
  try {
    const response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with exactly: HISTORYVERSE_AI_OK" }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 20 },
      }),
    });
    if (!response.ok) return { ok: false, model: MODEL, reason: `gemini-${response.status}` };
    const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
    return { ok: text.includes("HISTORYVERSE_AI_OK"), model: MODEL, reason: text ? "responded" : "empty-response" };
  } catch {
    return { ok: false, model: MODEL, reason: "network-error" };
  }
}

export const Route = createFileRoute("/api/pitch-health")({
  server: {
    handlers: {
      GET: async () => Response.json(await health(), { headers: { "cache-control": "no-store" } }),
    },
  },
});
