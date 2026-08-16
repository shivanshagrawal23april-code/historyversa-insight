import { createServerFn } from "@tanstack/react-start";
import { getGeminiApiKey, getGeminiConfigStatus } from "@/lib/gemini-config";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-3-flash-preview";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";
const SUPABASE_URL = "https://qfmmbzzvucvewpcmgesv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2";

const CRITICAL_TABLES = [
  "chat_threads",
  "chat_messages",
  "scenarios",
  "projects",
  "shared_reports",
  "usage_events",
  "sources",
  "shown_images",
] as const;

async function checkAi() {
  const config = getGeminiConfigStatus();
  if (!config.configured) return { ok: false, reason: "no-usable-ai-key", config };

  try {
    const response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": getGeminiApiKey() },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with exactly: HISTORYVERSE_AI_OK" }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 20 },
      }),
    });

    if (!response.ok) return { ok: false, reason: `gemini-${response.status}`, config };
    const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
    return { ok: text.includes("HISTORYVERSE_AI_OK"), reason: text ? "responded" : "empty-response", config };
  } catch {
    return { ok: false, reason: "gemini-network-or-config-error", config };
  }
}

async function checkTable(table: string) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&limit=0`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    const body = response.ok ? "" : (await response.text().catch(() => "")).slice(0, 180);
    return {
      table,
      ok: response.ok,
      status: response.status,
      reason: response.ok ? "reachable" : (body || `http-${response.status}`),
    };
  } catch {
    return { table, ok: false, status: 0, reason: "network-error" };
  }
}

export const getPitchAiHealth = createServerFn({ method: "GET" }).handler(async () => {
  const [ai, tables] = await Promise.all([
    checkAi(),
    Promise.all(CRITICAL_TABLES.map((table) => checkTable(table))),
  ]);

  const databaseOk = tables.every((item) => item.ok);
  return {
    ok: ai.ok && databaseOk,
    model: MODEL,
    project: "HistoryVerse Production",
    projectRef: "qfmmbzzvucvewpcmgesv",
    ai,
    databaseOk,
    tables,
  };
});
