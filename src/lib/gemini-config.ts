const GEMINI_API_KEY_PATTERN = /(?:AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_-]{20,})/;

const SOURCES = [
  ["GEMINI_API_KEY", () => process.env.GEMINI_API_KEY],
  ["GOOGLE_API_KEY", () => process.env.GOOGLE_API_KEY],
  ["GOOGLE_GENERATIVE_AI_API_KEY", () => process.env.GOOGLE_GENERATIVE_AI_API_KEY],
  ["history", () => process.env.history],
] as const;

/**
 * Extract a Google AI Studio API key from a Vercel environment value without assuming
 * the value is stored as the bare key. This tolerates values such as:
 *   GEMINI_API_KEY=AIza...
 *   GOOGLE_API_KEY = "AIza..."
 *   {"GEMINI_API_KEY":"AIza..."}
 * while never exposing the secret to the client.
 */
export function extractGeminiKey(raw: string | undefined | null): string {
  if (!raw) return "";
  const match = String(raw).match(GEMINI_API_KEY_PATTERN);
  return match?.[0] ?? "";
}

export function getGeminiApiKey(): string {
  for (const [, read] of SOURCES) {
    const key = extractGeminiKey(read());
    if (key) return key;
  }
  throw new Error("HistoryVerse AI is temporarily unavailable because its server AI credential is not valid.");
}

/** Safe metadata for diagnostics. Never returns any secret material. */
export function getGeminiConfigStatus() {
  const sources = SOURCES.map(([name, read]) => {
    const raw = read();
    return {
      name,
      present: Boolean(raw && String(raw).trim()),
      containsGoogleAiKey: Boolean(extractGeminiKey(raw)),
    };
  });
  const usableSource = sources.find((source) => source.containsGoogleAiKey)?.name ?? null;
  return { configured: Boolean(usableSource), usableSource, sources };
}
