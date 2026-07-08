import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// Seed a small canonical set of entities the first time the user opens the atlas,
// so the graph is meaningful on first load instead of a blank canvas.
const SEED: Array<{ key: string; name: string; kind: string; era: string; region: string; brief: string; lat?: number; lng?: number; y0?: number; y1?: number }> = [
  { key: "rome-republic", name: "Roman Republic", kind: "polity", era: "Classical", region: "Mediterranean", brief: "Res publica of the Latin peninsula, 509–27 BCE.", lat: 41.9, lng: 12.5, y0: -509, y1: -27 },
  { key: "rome-empire", name: "Roman Empire", kind: "polity", era: "Classical", region: "Mediterranean", brief: "Imperial phase of Rome, 27 BCE – 476 CE (west).", lat: 41.9, lng: 12.5, y0: -27, y1: 476 },
  { key: "byzantium", name: "Byzantine Empire", kind: "polity", era: "Medieval", region: "Eastern Mediterranean", brief: "Eastern Roman continuity, 330–1453.", lat: 41.0, lng: 28.98, y0: 330, y1: 1453 },
  { key: "han", name: "Han Dynasty", kind: "polity", era: "Classical", region: "East Asia", brief: "Chinese empire, 202 BCE – 220 CE.", lat: 34.34, lng: 108.94, y0: -202, y1: 220 },
  { key: "tang", name: "Tang Dynasty", kind: "polity", era: "Medieval", region: "East Asia", brief: "Cosmopolitan Chinese golden age, 618–907.", lat: 34.34, lng: 108.94, y0: 618, y1: 907 },
  { key: "abbasid", name: "Abbasid Caliphate", kind: "polity", era: "Medieval", region: "Middle East", brief: "Islamic empire from Baghdad, 750–1258.", lat: 33.31, lng: 44.36, y0: 750, y1: 1258 },
  { key: "mongol", name: "Mongol Empire", kind: "polity", era: "Medieval", region: "Central Asia", brief: "Largest contiguous empire, 1206–1368.", lat: 47.92, lng: 106.92, y0: 1206, y1: 1368 },
  { key: "ottoman", name: "Ottoman Empire", kind: "polity", era: "Early Modern", region: "Eastern Mediterranean", brief: "Turkish empire, 1299–1922.", lat: 41.01, lng: 28.98, y0: 1299, y1: 1922 },
  { key: "mughal", name: "Mughal Empire", kind: "polity", era: "Early Modern", region: "South Asia", brief: "Indo-Persian empire, 1526–1857.", lat: 28.61, lng: 77.21, y0: 1526, y1: 1857 },
  { key: "spain-habsburg", name: "Habsburg Spain", kind: "polity", era: "Early Modern", region: "Iberia", brief: "Global Spanish empire, 1516–1700.", lat: 40.42, lng: -3.7, y0: 1516, y1: 1700 },
  { key: "britain", name: "British Empire", kind: "polity", era: "Modern", region: "Global", brief: "Maritime empire, c. 1583–1997.", lat: 51.5, lng: -0.13, y0: 1583, y1: 1997 },
  { key: "france-napoleonic", name: "Napoleonic France", kind: "polity", era: "Modern", region: "Western Europe", brief: "1804–1815 imperial France.", lat: 48.85, lng: 2.35, y0: 1804, y1: 1815 },
  { key: "ussr", name: "Soviet Union", kind: "polity", era: "Modern", region: "Eurasia", brief: "1922–1991.", lat: 55.75, lng: 37.62, y0: 1922, y1: 1991 },
  { key: "usa", name: "United States", kind: "polity", era: "Modern", region: "North America", brief: "Constitutional republic, 1776–present.", lat: 38.9, lng: -77.04, y0: 1776, y1: 2100 },
  { key: "caesar", name: "Julius Caesar", kind: "person", era: "Classical", region: "Rome", brief: "General and dictator, 100–44 BCE.", y0: -100, y1: -44 },
  { key: "augustus", name: "Augustus", kind: "person", era: "Classical", region: "Rome", brief: "First Roman emperor, 63 BCE – 14 CE.", y0: -63, y1: 14 },
  { key: "genghis", name: "Genghis Khan", kind: "person", era: "Medieval", region: "Steppe", brief: "Mongol founder, c. 1162–1227.", y0: 1162, y1: 1227 },
  { key: "napoleon", name: "Napoleon Bonaparte", kind: "person", era: "Modern", region: "France", brief: "Emperor of the French, 1769–1821.", y0: 1769, y1: 1821 },
  { key: "printing", name: "Printing Press (movable type)", kind: "idea", era: "Early Modern", region: "Rhineland", brief: "Gutenberg's press, c. 1440.", lat: 50.0, lng: 8.27, y0: 1440, y1: 1440 },
  { key: "reformation", name: "Protestant Reformation", kind: "event", era: "Early Modern", region: "German lands", brief: "1517 onward.", lat: 51.87, lng: 12.64, y0: 1517, y1: 1648 },
  { key: "black-death", name: "Black Death", kind: "event", era: "Late Medieval", region: "Eurasia", brief: "Bubonic plague pandemic, 1346–1353.", lat: 45, lng: 15, y0: 1346, y1: 1353 },
  { key: "columbian-exchange", name: "Columbian Exchange", kind: "event", era: "Early Modern", region: "Atlantic", brief: "Post-1492 biotic exchange.", lat: 18, lng: -66, y0: 1492, y1: 1700 },
  { key: "industrial-rev", name: "Industrial Revolution", kind: "event", era: "Modern", region: "Britain", brief: "c. 1760–1840.", lat: 53.48, lng: -2.24, y0: 1760, y1: 1840 },
  { key: "french-rev", name: "French Revolution", kind: "event", era: "Modern", region: "France", brief: "1789–1799.", lat: 48.85, lng: 2.35, y0: 1789, y1: 1799 },
  { key: "ww1", name: "World War I", kind: "event", era: "Modern", region: "Global", brief: "1914–1918.", lat: 50.85, lng: 4.35, y0: 1914, y1: 1918 },
  { key: "ww2", name: "World War II", kind: "event", era: "Modern", region: "Global", brief: "1939–1945.", lat: 52.52, lng: 13.4, y0: 1939, y1: 1945 },
  { key: "enlightenment", name: "The Enlightenment", kind: "idea", era: "Early Modern", region: "Europe", brief: "Age of Reason, c. 1685–1815.", y0: 1685, y1: 1815 },
  { key: "silk-road", name: "Silk Road", kind: "idea", era: "Classical", region: "Eurasia", brief: "Trans-Eurasian trade network.", lat: 39.9, lng: 76.17, y0: -130, y1: 1450 },
  { key: "buddhism", name: "Buddhism", kind: "idea", era: "Classical", region: "South Asia", brief: "Founded c. 5th century BCE.", lat: 25.09, lng: 85.14, y0: -500, y1: 2100 },
  { key: "islam", name: "Islam", kind: "idea", era: "Medieval", region: "Arabia", brief: "Founded 610 CE.", lat: 21.42, lng: 39.83, y0: 610, y1: 2100 },
];

const SEED_EDGES: Array<[string, string, string, number]> = [
  ["rome-republic", "rome-empire", "succeeded by", 0.95],
  ["rome-empire", "byzantium", "continued as", 0.85],
  ["han", "tang", "cultural continuity", 0.6],
  ["abbasid", "mongol", "sacked by", 0.9],
  ["byzantium", "ottoman", "conquered by", 0.95],
  ["mongol", "ottoman", "displaced", 0.5],
  ["mongol", "black-death", "spread of", 0.75],
  ["printing", "reformation", "enabled", 0.85],
  ["reformation", "enlightenment", "precursor to", 0.7],
  ["enlightenment", "french-rev", "inspired", 0.9],
  ["french-rev", "napoleon", "produced", 0.85],
  ["napoleon", "france-napoleonic", "led", 0.99],
  ["industrial-rev", "britain", "transformed", 0.9],
  ["britain", "usa", "colonized", 0.85],
  ["ww1", "ww2", "caused", 0.85],
  ["ww1", "ussr", "produced", 0.75],
  ["ww2", "usa", "elevated", 0.8],
  ["ww2", "ussr", "elevated", 0.8],
  ["silk-road", "han", "connected", 0.7],
  ["silk-road", "tang", "connected", 0.85],
  ["islam", "abbasid", "founding faith of", 0.95],
  ["buddhism", "tang", "flourished under", 0.7],
  ["caesar", "augustus", "adopted", 0.9],
  ["caesar", "rome-republic", "ended", 0.85],
  ["augustus", "rome-empire", "founded", 0.99],
  ["genghis", "mongol", "founded", 0.99],
  ["columbian-exchange", "spain-habsburg", "enriched", 0.85],
];

async function ensureSeeded(supabase: SupabaseCtx, userId: string): Promise<void> {
  const { count } = await supabase.from("entities").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) return;

  const rows = SEED.map((s) => ({
    user_id: userId, canonical_key: s.key, name: s.name, kind: s.kind,
    era: s.era, region: s.region, brief: s.brief,
  }));
  const { data: inserted, error } = await supabase.from("entities").insert(rows).select("id, canonical_key");
  if (error) return;
  const insertedRows = (inserted ?? []) as Array<{ id: string; canonical_key: string }>;
  const keyToId = new Map(insertedRows.map((r) => [r.canonical_key, r.id] as [string, string]));

  const placeRows = SEED.filter((s) => s.lat != null && s.lng != null && keyToId.get(s.key)).map((s) => ({
    entity_id: keyToId.get(s.key)!, user_id: userId,
    lat: s.lat!, lng: s.lng!, date_start: s.y0 ?? null, date_end: s.y1 ?? null,
  }));
  if (placeRows.length) await supabase.from("entity_places").insert(placeRows);

  const edgeRows = SEED_EDGES
    .filter(([a, b]) => keyToId.get(a) && keyToId.get(b))
    .map(([a, b, label, weight]) => ({
      user_id: userId, source_id: keyToId.get(a)!, target_id: keyToId.get(b)!, relation: label, weight,
    }));
  if (edgeRows.length) await supabase.from("entity_edges").insert(edgeRows);
}

type SupabaseCtx = {
  from: (table: string) => {
    select: (cols: string, opts?: { count: "exact"; head: boolean }) => Promise<{ data: unknown; count: number | null; error: unknown }> & {
      eq: (col: string, val: unknown) => unknown; order: (col: string, opts?: unknown) => unknown;
    };
    insert: (rows: unknown) => { select: (cols?: string) => Promise<{ data: unknown[] | null; error: { message: string } | null }> };
  };
};

export const getAtlas = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await ensureSeeded(context.supabase as unknown as SupabaseCtx, context.userId);
    const [entities, edges, places] = await Promise.all([
      context.supabase.from("entities").select("id, name, kind, era, region, brief, canonical_key"),
      context.supabase.from("entity_edges").select("id, source_id, target_id, relation, weight"),
      context.supabase.from("entity_places").select("entity_id, lat, lng, date_start, date_end"),
    ]);
    return {
      entities: entities.data ?? [],
      edges: edges.data ?? [],
      places: places.data ?? [],
    };
  });

export const createEntity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    name: z.string().min(1).max(200),
    kind: z.enum(["person", "polity", "place", "event", "idea", "artifact"]),
    era: z.string().max(80).optional(),
    region: z.string().max(120).optional(),
    brief: z.string().max(2000).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    date_start: z.number().int().optional(),
    date_end: z.number().int().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const canonical = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80) + "-" + Math.random().toString(36).slice(2, 6);
    const { data: ent, error } = await context.supabase.from("entities").insert({
      user_id: context.userId, name: data.name, kind: data.kind,
      canonical_key: canonical, era: data.era ?? null, region: data.region ?? null, brief: data.brief ?? null,
    }).select().single();
    if (error) throw error;
    if (data.lat != null && data.lng != null) {
      await context.supabase.from("entity_places").insert({
        entity_id: ent.id, user_id: context.userId, lat: data.lat, lng: data.lng,
        date_start: data.date_start ?? null, date_end: data.date_end ?? null,
      });
    }
    return ent;
  });

export const linkEntities = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    source_id: z.string().uuid(), target_id: z.string().uuid(),
    relation: z.string().min(1).max(80), weight: z.number().min(0).max(1).default(0.5),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("entity_edges").insert({
      user_id: context.userId, source_id: data.source_id, target_id: data.target_id,
      relation: data.relation, weight: data.weight,
    }).select().single();
    if (error) throw error;
    return row;
  });
