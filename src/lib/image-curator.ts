/** Turn raw Commons results into a tiny, authentic visual story. A beautiful
 * but unrelated image is worse than an empty plate, so subject relevance and
 * historical visual quality are hard gates rather than soft preferences. */

import type { MemoryIndex } from "./image-memory";

export type ArchiveImage = {
  key: string;
  title: string;
  description?: string | undefined;
  credit?: string | undefined;
  licence?: string | undefined;
  url: string;
  thumb: string;
  width: number;
  height: number;
  mime: string;
  sourcePage: string;
};

export type VisualBeat = {
  concept: string;
  category: string;
  era?: string | undefined;
  query: string;
  role: string;
  caption?: string | undefined;
  plateTitle?: string | undefined;
  takeaway?: string | undefined;
  dateLabel?: string | undefined;
};

export type CuratedImage = ArchiveImage & {
  concept: string;
  category: string;
  role: string;
  caption?: string | undefined;
  plateTitle?: string | undefined;
  takeaway?: string | undefined;
  dateLabel?: string | undefined;
  score: number;
};

const ROLE_ORDER = ["context", "event", "development", "consequence"];
const ART_SIGNAL = /(painting|oil on|engraving|etching|lithograph|fresco|mosaic|miniature|illumination|manuscript|codex|woodcut|watercolou?r|bust|sculpture|statue|relief|drawing|sketch|map of|atlas|cartograph|daguerreotype|albumen|archival photograph|photograph,? 1[89])/i;
const MODERN_OR_WEAK = /(self[- ]?taken|photograph by|interior|tourist|travel|street view|aerial view|panorama|snapshot|modern|20\d\d|19[6-9]\d)/i;
const GENERIC = new Set([
  "history", "historical", "image", "images", "art", "archive", "collection", "museum",
  "painting", "portrait", "map", "maps", "manuscript", "document", "artifact", "architecture",
  "scene", "event", "context", "development", "consequence", "period", "ancient", "medieval",
  "modern", "what", "when", "where", "why", "how", "which", "that", "this", "from", "with",
  "about", "into", "were", "was", "have", "does", "did", "become", "became", "powerful",
]);
const CANONICAL: Record<string, string> = {
  roman: "rome", romans: "rome", rome: "rome",
  greek: "greece", greece: "greece",
  british: "britain", england: "britain",
};

function tokens(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3);
}

function meaningfulTokens(s: string): string[] {
  return [...new Set(tokens(s).map((word) => CANONICAL[word] ?? word).filter((word) => !GENERIC.has(word)))];
}

function overlap(a: string[], b: Set<string>): number {
  if (!a.length) return 0;
  return a.filter((word) => b.has(word)).length / a.length;
}

function tooSimilar(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const A = new Set(a.split(" ").filter(Boolean));
  const B = new Set(b.split(" ").filter(Boolean));
  const intersection = [...A].filter((word) => B.has(word)).length;
  const union = new Set([...A, ...B]).size;
  return union > 0 && intersection / union > 0.72;
}

function matchesAnchor(img: ArchiveImage, beat: VisualBeat, subject?: string) {
  const anchors = meaningfulTokens(`${beat.concept} ${subject ?? ""}`);
  if (!anchors.length) return true;
  const file = new Set(meaningfulTokens(`${img.title} ${img.description ?? ""}`));
  const matches = anchors.filter((anchor) => file.has(anchor)).length;
  // Maps and architectural photographs often mention a country but not the
  // actual historical subject. They must match two subject anchors to appear.
  const isContextual = /\b(map|atlas|architecture|building|palace|fort|city)\b/i.test(`${img.title} ${img.description ?? ""}`);
  return matches >= (isContextual && anchors.length >= 2 ? 2 : 1);
}

function hasPremiumVisualSignal(img: ArchiveImage) {
  const text = `${img.title} ${img.description ?? ""} ${img.credit ?? ""}`;
  if (MODERN_OR_WEAK.test(text)) return false;
  if (!ART_SIGNAL.test(text)) return false;
  const pixels = img.width * img.height;
  return pixels >= 1_200_000 && Math.min(img.width, img.height) >= 700;
}

function scoreCandidate(img: ArchiveImage, beat: VisualBeat, subjectTokens: Set<string>, memory: MemoryIndex): number {
  const text = `${img.title} ${img.description ?? ""}`;
  const fileTokens = new Set(meaningfulTokens(text));
  const beatTokens = meaningfulTokens(`${beat.concept} ${beat.query} ${beat.era ?? ""}`);
  const matchedSubject = [...subjectTokens].filter((token) => fileTokens.has(token)).length;
  const matchedBeat = beatTokens.filter((token) => fileTokens.has(token)).length;
  const pixels = img.width * img.height;
  const ratio = img.width / img.height;

  let score = 2.7 + matchedSubject * 2.1 + matchedBeat * 1.35;
  score += Math.min(1.8, pixels / 5_000_000);
  if (ratio > 0.58 && ratio < 2.25) score += 0.45;
  if (img.description && img.description.length > 80) score += 0.35;
  if (img.licence) score += 0.2;
  score -= (memory.penalty.get(img.key) ?? 0) * 3.5;
  return score;
}

/** At most one genuinely relevant, rights-described historical work per beat.
 * Any candidate that is modern, decorative-only, low-resolution, or unanchored
 * to the question is never allowed into the answer. */
export function curate(
  beats: VisualBeat[],
  candidates: Map<string, ArchiveImage[]>,
  opts: { subject?: string | undefined; memory: MemoryIndex; max?: number },
): CuratedImage[] {
  const subjectTokens = new Set(meaningfulTokens(opts.subject ?? ""));
  const max = opts.max ?? 5;
  const chosen: CuratedImage[] = [];
  const usedKeys: string[] = [];
  const usedPages = new Set<string>();

  for (const beat of beats) {
    if (chosen.length >= max) break;
    const pool = candidates.get(beat.query) ?? [];
    let best: CuratedImage | null = null;

    for (const img of pool) {
      if (!hasPremiumVisualSignal(img)) continue;
      if (!matchesAnchor(img, beat, opts.subject)) continue;
      if (memoryBlocked(img, opts.memory) || usedPages.has(img.sourcePage) || usedKeys.some((key) => tooSimilar(key, img.key))) continue;

      const score = scoreCandidate(img, beat, subjectTokens, opts.memory);
      if (!best || score > best.score) {
        best = { ...img, concept: beat.concept, category: beat.category, role: (beat.role || "context").toLowerCase(), caption: beat.caption, plateTitle: beat.plateTitle, takeaway: beat.takeaway, dateLabel: beat.dateLabel, score };
      }
    }

    if (best && best.score >= 5.0) {
      chosen.push(best);
      usedKeys.push(best.key);
      usedPages.add(best.sourcePage);
    }
  }

  return chosen.sort((a, b) => {
    const ra = ROLE_ORDER.findIndex((role) => a.role.includes(role));
    const rb = ROLE_ORDER.findIndex((role) => b.role.includes(role));
    if (ra !== rb) return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
    return b.score - a.score;
  });
}

function memoryBlocked(img: ArchiveImage, memory: MemoryIndex): boolean {
  if (memory.blocked.has(img.key)) return true;
  for (const key of memory.blocked) if (tooSimilar(key, img.key)) return true;
  return false;
}
