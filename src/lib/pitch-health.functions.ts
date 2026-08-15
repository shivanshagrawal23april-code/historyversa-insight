import { createServerFn } from "@tanstack/react-start";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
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

function geminiKey() {
  const normalize = (raw: string | undefined) => {
    let value = raw?.trim() ?? "";
    value = value.replace(/^GEMINI_API_KEY\s*=\s*/i, "");
    return value.replace(/^["']|["']$/g, "").trim();
  };
  const keys = [normalize(process.env.GEMINI_API_KEY), normalize(process.env.history)].filter(Boolean);
  return keys.find((key) => key.startsWith("AIza")) ?? keys[0] ?? "";
}

async function checkAi() {
  const key = geminiKey();
  if (!key) return { ok: false, reason: "missing-key" };
  if (!key.startsWith("AIza")) return { ok: false, reason: "wrong-key-type" };

  try {
    const response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with exactly: HISTORYVERSE_AI_OK" }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 20 },
      }),
    });

    if (!response.ok) return { ok: false, reason: `gemini-${response.status}` };
    const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
    return { ok: text.includes("HISTORYVERSE_AI_OK"), reason: text ? "responded" : "empty-response" };
  } catch {
    return { ok: false, reason: "gemini-network-error" };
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

/** Server-side diagnostic for the pitch. Never returns API keys or secrets. */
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
