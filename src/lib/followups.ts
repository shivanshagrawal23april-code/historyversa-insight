/** Follow-up questions are emitted by the historian on a sentinel line and stripped at render. */
const SENTINEL = /\n?\[\[FOLLOWUPS\]\]([^\n]*)/i;

export function splitFollowUps(content: string): { body: string; followUps: string[] } {
  const m = content.match(SENTINEL);
  if (!m) return { body: content, followUps: [] };
  const followUps = (m[1] ?? "")
    .split("||")
    .map((s) => s.trim().replace(/^[-–•\s]+/, ""))
    .filter((s) => s.length > 3)
    .slice(0, 5);
  return { body: content.replace(SENTINEL, "").trimEnd(), followUps };
}
