/**
 * Curation: turn raw archival candidates into a small, diverse, story-ordered set.
 * Ranking = relevance + authenticity + visual quality + uniqueness + category diversity.
 */

import type { MemoryIndex } from "./image-memory";

/** One authentic archival image with its provenance. */
export type ArchiveImage = {
  /** Stable identity across crops/resizes — used for de-duplication and memory. */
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

/** Painting/manuscript/map material scores above modern photographs of the same subject. */
const AUTHENTIC = /(painting|oil on|engraving|etching|lithograph|fresco|mosaic|miniature|illumination|manuscript|codex|woodcut|portrait of|map of|plan of|bust of|relief|sculpture|drawing|watercolou?r|daguerreotype|photograph, 1[89]|archival)/i;
const MODERN_PHOTO = /(20\d\d|19[6-9]\d)/;

function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);
}

function overlap(a: string[], b: Set<string>): number {
  if (!a.length) return 0;
  return a.filter((w) => b.has(w)).length / a.length;
}

/** Cheap near-duplicate test on normalised identity keys. */
function tooSimilar(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.includes(b) || b.includes(a)) return true;
  const A = new Set(a.split(" ").filter(Boolean));
  const B = new Set(b.split(" ").filter(Boolean));
  const inter = [...A].filter((w) => B.has(w)).length;
  const union = new Set([...A, ...B]).size;
  return union > 0 && inter / union > 0.72;
}

function scoreCandidate(
  img: ArchiveImage,
  beat: VisualBeat,
  subjectTokens: Set<string>,
  memory: MemoryIndex,
): number {
  const text = `${img.title} ${img.description ?? ""}`;
  const t = tokens(text);

  // Relevance: how much of the beat (and the answer's subject) does this file actually depict?
  const fileTokens = new Set(t);
  const titleTokens = new Set(tokens(img.title));
  const beatTokens = [...new Set(tokens(`${beat.concept} ${beat.query} ${beat.era ?? ""}`))];
  let score =
    3.2 * overlap(beatTokens, fileTokens) +
    1.6 * overlap(beatTokens, titleTokens) +
    1.2 * overlap([...subjectTokens], fileTokens);

  // Historical authenticity
  if (AUTHENTIC.test(text)) score += 1.6;
  if (MODERN_PHOTO.test(img.title)) score -= 0.9;

  // Visual quality
  const px = img.width * img.height;
  score += Math.min(1.4, px / 6_000_000);
  if (img.description && img.description.length > 80) score += 0.35;
  const ratio = img.width / img.height;
  if (ratio > 1.15 && ratio < 2.1) score += 0.3; // cinematic framing
  if (img.licence) score += 0.15;

  // Novelty against recent viewing history
  const seen = memory.penalty.get(img.key) ?? 0;
  score -= seen * 2.6;

  return score;
}

/**
 * Choose at most one image per beat, keeping only genuinely strong candidates.
 * Weak beats are dropped rather than filled — 3 excellent images beat 8 mediocre ones.
 */
export function curate(
  beats: VisualBeat[],
  candidates: Map<string, ArchiveImage[]>,
  opts: { subject?: string | undefined; memory: MemoryIndex; max?: number },
): CuratedImage[] {
  const subjectTokens = new Set(tokens(opts.subject ?? ""));
  const max = opts.max ?? 8;

  const chosen: CuratedImage[] = [];
  const usedKeys: string[] = [];
  const usedCategories = new Map<string, number>();
  const usedPages = new Set<string>();

  for (const beat of beats) {
    if (chosen.length >= max) break;
    const pool = candidates.get(beat.query) ?? [];
    let best: CuratedImage | null = null;

    for (const img of pool) {
      if (memoryBlocked(img, opts.memory)) continue;
      if (usedPages.has(img.sourcePage)) continue;
      if (usedKeys.some((k) => tooSimilar(k, img.key))) continue;

      let s = scoreCandidate(img, beat, subjectTokens, opts.memory);
      // Category diversity: a second map, a third portrait, gets progressively cheaper
      s -= 0.85 * (usedCategories.get(beat.category) ?? 0);

      if (!best || s > best.score) {
        best = {
          ...img,
          concept: beat.concept,
          category: beat.category,
          role: (beat.role || "context").toLowerCase(),
          caption: beat.caption,
          plateTitle: beat.plateTitle,
          takeaway: beat.takeaway,
          dateLabel: beat.dateLabel,
          score: s,
        };
      }
    }

    // Quality floor — a beat with no convincing candidate contributes nothing.
    if (best && best.score >= 1.1) {
      chosen.push(best);
      usedKeys.push(best.key);
      usedPages.add(best.sourcePage);
      usedCategories.set(best.category, (usedCategories.get(best.category) ?? 0) + 1);
    }
  }

  // Story order: context → event → development → consequence, then by strength.
  return chosen.sort((a, b) => {
    const ra = ROLE_ORDER.findIndex((r) => a.role.includes(r));
    const rb = ROLE_ORDER.findIndex((r) => b.role.includes(r));
    if (ra !== rb) return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
    return b.score - a.score;
  });
}

function memoryBlocked(img: ArchiveImage, memory: MemoryIndex): boolean {
  if (memory.blocked.has(img.key)) return true;
  for (const key of memory.blocked) if (tooSimilar(key, img.key)) return true;
  return false;
}
