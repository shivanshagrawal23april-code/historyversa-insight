/**
 * Recent-image memory: how strongly a candidate should be penalised for having
 * been shown before. Pure functions so both server and client can reason about it.
 */

export type ShownImage = { image_key: string; subject: string | null; category: string | null; created_at: string };

const HARD_BLOCK_COUNT = 24; // the most recent images are excluded outright

export type MemoryIndex = {
  blocked: Set<string>;
  /** key -> decaying penalty, 0..1 (1 = just seen) */
  penalty: Map<string, number>;
  categories: Map<string, number>;
};

export function buildMemory(rows: ShownImage[]): MemoryIndex {
  const blocked = new Set<string>();
  const penalty = new Map<string, number>();
  const categories = new Map<string, number>();

  rows.forEach((row, i) => {
    if (i < HARD_BLOCK_COUNT) blocked.add(row.image_key);
    // Older sightings fade: position 0 -> 1.0, position 100 -> ~0.1
    const decayed = Math.max(0.08, 1 - i / 110);
    const prev = penalty.get(row.image_key) ?? 0;
    if (decayed > prev) penalty.set(row.image_key, decayed);
    if (row.category) categories.set(row.category, (categories.get(row.category) ?? 0) + 1);
  });

  return { blocked, penalty, categories };
}

export const EMPTY_MEMORY: MemoryIndex = { blocked: new Set(), penalty: new Map(), categories: new Map() };
