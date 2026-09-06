/**
 * Every historian answer carries a structured context envelope after the prose.
 * The interface reads it to assemble a timeline, a map, connected people/events
 * and next discoveries — but only the parts the answer actually needs.
 */

export type ContextTimelineEntry = { year: string; label: string; note?: string | undefined; sort?: number | undefined };
export type ContextPlace = { name: string; lat: number; lng: number; year?: string | undefined; note?: string | undefined };
export type ContextLink = { name: string; why?: string | undefined; when?: string | undefined };
export type ContextNext = { label: string; question: string };
export type ContextSource = {
  title: string;
  url: string;
  publisher?: string | undefined;
  author?: string | undefined;
  year?: string | undefined;
  kind?: string | undefined;
  locator?: string | undefined;
  supports?: string | undefined;
  verification?: string | undefined;
};
export type ContextAssumption = { label: string; text: string; confidence?: string | undefined };
export type ContextDiscovery = { name: string; kind: string };
/** A visual concept the answer asks the archive for — see image-curator. */
export type ContextVisual = {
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

export type AnswerContext = {
  subject?: string | undefined;
  lens?: string | undefined;
  headline?: string | undefined;
  summary?: string | undefined;
  whyThisMatters?: string | undefined;
  todayILearned?: string | undefined;
  timeline: ContextTimelineEntry[];
  map: { why?: string | undefined; span?: string | undefined; places: ContextPlace[] } | null;
  people: ContextLink[];
  events: ContextLink[];
  connections: ContextLink[];
  discovered: ContextDiscovery[];
  next: ContextNext[];
  sources: ContextSource[];
  assumptions: ContextAssumption[];
  visuals: ContextVisual[];
};

const EMPTY: AnswerContext = {
  timeline: [],
  map: null,
  people: [],
  events: [],
  connections: [],
  discovered: [],
  next: [],
  sources: [],
  assumptions: [],
  visuals: [],
};

const BLOCK = /\[\[CONTEXT\]\]\s*([\s\S]*?)(?:\[\[\/CONTEXT\]\]|$)/i;

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}
function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}
function num(v: unknown): number | undefined {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

function links(v: unknown): ContextLink[] {
  return asArray(v)
    .map((raw): ContextLink | null => {
      const o = (raw ?? {}) as Record<string, unknown>;
      const name = str(o.name) ?? str(o.label);
      if (!name) return null;
      return { name, why: str(o.why) ?? str(o.note), when: str(o.when) ?? str(o.year) };
    })
    .filter((x): x is ContextLink => !!x)
    .slice(0, 10);
}

/** Split a stored assistant message into renderable prose and its context envelope. */
export function parseAnswer(content: string): { body: string; context: AnswerContext } {
  const m = content.match(BLOCK);
  if (!m) return { body: content, context: EMPTY };
  const body = content.replace(BLOCK, "").trimEnd();

  let json: Record<string, unknown> = {};
  const raw = (m[1] ?? "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    json = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        json = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return { body, context: EMPTY };
      }
    } else return { body, context: EMPTY };
  }

  const timeline = asArray(json.timeline)
    .map((raw2): ContextTimelineEntry | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const label = str(o.label) ?? str(o.name);
      const year = str(o.year) ?? str(o.when);
      if (!label || !year) return null;
      return { year, label, note: str(o.note), sort: num(o.sort) };
    })
    .filter((x): x is ContextTimelineEntry => !!x)
    .slice(0, 14);

  const mapRaw = (json.map ?? null) as Record<string, unknown> | null;
  const places = asArray(mapRaw?.places)
    .map((raw2): ContextPlace | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const name = str(o.name);
      const lat = num(o.lat);
      const lng = num(o.lng);
      if (!name || lat === undefined || lng === undefined) return null;
      if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
      return { name, lat, lng, year: str(o.year), note: str(o.note) };
    })
    .filter((x): x is ContextPlace => !!x)
    .slice(0, 12);

  const next = asArray(json.next)
    .map((raw2): ContextNext | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const label = str(o.label) ?? str(o.name);
      const question = str(o.question) ?? label;
      if (!label || !question) return null;
      return { label, question };
    })
    .filter((x): x is ContextNext => !!x)
    .slice(0, 6);

  const discovered = asArray(json.discovered)
    .map((raw2): ContextDiscovery | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const name = str(o.name);
      if (!name) return null;
      return { name, kind: (str(o.kind) ?? "topic").toLowerCase() };
    })
    .filter((x): x is ContextDiscovery => !!x)
    .slice(0, 20);

  const sources = asArray(json.sources)
    .map((raw2): ContextSource | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const title = str(o.title) ?? str(o.name);
      const url = str(o.url) ?? str(o.href);
      if (!title || !url || !/^https?:\/\//i.test(url)) return null;
      return {
        title,
        url,
        publisher: str(o.publisher) ?? str(o.credit),
        author: str(o.author),
        year: str(o.year),
        kind: str(o.kind),
        locator: str(o.locator) ?? str(o.page) ?? str(o.chapter),
        supports: str(o.supports) ?? str(o.relevance),
        verification: str(o.verification),
      };
    })
    .filter((x): x is ContextSource => !!x)
    .slice(0, 8);

  const assumptions = asArray(json.assumptions)
    .map((raw2): ContextAssumption | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const label = str(o.label) ?? str(o.name);
      const text = str(o.text) ?? str(o.note) ?? str(o.why);
      if (!label || !text) return null;
      return { label, text, confidence: str(o.confidence) };
    })
    .filter((x): x is ContextAssumption => !!x)
    .slice(0, 12);

  const visuals = asArray(json.visuals)
    .map((raw2): ContextVisual | null => {
      const o = (raw2 ?? {}) as Record<string, unknown>;
      const concept = str(o.concept) ?? str(o.subject) ?? str(o.name);
      const query = str(o.query) ?? concept;
      if (!concept || !query) return null;
      return {
        concept,
        category: (str(o.category) ?? "scene").toLowerCase(),
        era: str(o.era),
        query,
        role: (str(o.role) ?? "context").toLowerCase(),
        caption: str(o.caption) ?? str(o.why),
        plateTitle: str(o.plateTitle) ?? str(o.plate_title) ?? str(o.title),
        takeaway: str(o.takeaway) ?? str(o.fact) ?? str(o.insight),
        dateLabel: str(o.dateLabel) ?? str(o.date_label) ?? str(o.date) ?? str(o.era),
      };
    })
    .filter((x): x is ContextVisual => !!x)
    .slice(0, 10);

  return {
    body,
    context: {
      subject: str(json.subject),
      lens: str(json.lens),
      headline: str(json.headline) ?? str(json.title),
      summary: str(json.summary),
      whyThisMatters: str(json.whyThisMatters) ?? str(json.why_this_matters),
      todayILearned: str(json.todayILearned) ?? str(json.today_i_learned),
      timeline,
      map: places.length >= 2 ? { why: str(mapRaw?.why), span: str(mapRaw?.span), places } : null,
      people: links(json.people),
      events: links(json.events),
      connections: links(json.connections),
      discovered,
      next,
      sources,
      assumptions,
      visuals,
    },
  };
}

export const EMPTY_CONTEXT = EMPTY;
