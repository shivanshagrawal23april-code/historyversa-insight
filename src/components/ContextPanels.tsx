import { useMemo, useState } from "react";
import { MapPinned } from "lucide-react";
import type { ContextTimelineEntry, ContextPlace } from "@/lib/answer-context";
import { ENTITIES, type Entity } from "@/data/entity-index";
import { useOpenEntity } from "@/components/HistoricalMarkdown";

const BY_NAME = new Map<string, Entity>(
  ENTITIES.flatMap((e) => e.aliases.map((a) => [a.toLowerCase(), e] as const)),
);

function match(name: string): Entity | undefined {
  return BY_NAME.get(name.trim().toLowerCase());
}

/** Contextual chronology — appears only when a sequence explains the answer. */
export function ContextTimeline({
  entries,
  onAsk,
  subject,
}: {
  entries: ContextTimelineEntry[];
  onAsk: (q: string) => void;
  subject?: string | undefined;
}) {
  const [active, setActive] = useState(0);
  const open = useOpenEntity();
  if (entries.length < 3) return null;

  const current = entries[Math.min(active, entries.length - 1)]!;

  return (
    <section className="border border-ink/20 bg-parchment-2/55 folio-corner">
      <header className="flex items-baseline justify-between gap-4 border-b border-ink/10 px-5 py-3">
        <p className="eyebrow">Chronology{subject ? ` · ${subject}` : ""}</p>
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          {entries[0]?.year} — {entries[entries.length - 1]?.year}
        </p>
      </header>

      <div className="overflow-x-auto px-5 pt-6 pb-2">
        <div className="relative min-w-[560px]">
          <div className="absolute left-0 right-0 top-[7px] h-px bg-ink/20" />
          <ol className="relative flex items-start justify-between gap-2">
            {entries.map((e, i) => {
              const on = i === active;
              return (
                <li key={`${e.year}-${i}`} className="flex-1 min-w-0">
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => {
                      const ent = match(e.label);
                      if (ent) open(ent);
                      else onAsk(`${e.label} (${e.year}) — what happened, why, and what followed?`);
                    }}
                    className="group block w-full text-left"
                  >
                    <span
                      className={`block h-3.5 w-3.5 rounded-full border-2 border-parchment transition ${
                        on ? "bg-ink scale-110" : "bg-bronze/70 group-hover:bg-bronze"
                      }`}
                    />
                    <span className="mt-2 block font-mono text-[10px] uppercase tracking-widest text-bronze-deep">
                      {e.year}
                    </span>
                    <span
                      className={`mt-1 block font-serif text-[12.5px] leading-snug line-clamp-3 transition ${
                        on ? "text-ink" : "text-ink-muted group-hover:text-ink-soft"
                      }`}
                    >
                      {e.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {current.note && (
        <p className="border-t border-ink/10 px-5 py-3 font-serif italic text-[14px] text-ink-soft">
          <span className="font-mono not-italic text-[10px] uppercase tracking-widest text-bronze-deep mr-2">
            {current.year}
          </span>
          {current.note}
        </p>
      )}
    </section>
  );
}

/** Contextual historical map — appears only when geography carries the argument. */
export function ContextMapPanel({
  places,
  why,
  span,
  onAsk,
}: {
  places: ContextPlace[];
  why?: string | undefined;
  span?: string | undefined;
  onAsk: (q: string) => void;
}) {
  const open = useOpenEntity();
  const bounds = useMemo(() => {
    const lats = places.map((p) => p.lat);
    const lngs = places.map((p) => p.lng);
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
    };
  }, [places]);

  if (places.length < 2) return null;

  return (
    <section className="border border-ink/20 bg-parchment-2/55 folio-corner">
      <header className="flex items-baseline justify-between gap-4 border-b border-ink/10 px-5 py-3">
        <p className="eyebrow flex items-center gap-2">
          <MapPinned className="h-3 w-3 text-bronze-deep" /> Geography
        </p>
        {span && <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{span}</p>}
      </header>

      <div className="grid md:grid-cols-[minmax(0,1fr)_240px]">
        <LazyMap places={places} bounds={bounds} />
        <div className="border-t md:border-t-0 md:border-l border-ink/10 p-4">
          {why && <p className="font-serif italic text-[13.5px] text-ink-soft mb-3">{why}</p>}
          <ul className="space-y-2">
            {places.map((p) => {
              const ent = match(p.name);
              return (
                <li key={p.name}>
                  <button
                    type="button"
                    onClick={() =>
                      ent
                        ? open(ent)
                        : onAsk(`Take me to ${p.name} — what was it, who lived there, and why did it matter?`)
                    }
                    className="text-left group"
                  >
                    <span className="font-serif text-[14px] text-ink group-hover:text-bronze-deep transition">
                      {p.name}
                    </span>
                    {p.year && (
                      <span className="ml-2 font-mono text-[9.5px] uppercase tracking-widest text-ink-muted">
                        {p.year}
                      </span>
                    )}
                    {p.note && <span className="block text-[12px] text-ink-muted leading-snug">{p.note}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** A quiet plotted chart of the places — no tiles, no libraries, no hydration risk. */
function LazyMap({
  places,
  bounds,
}: {
  places: ContextPlace[];
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number };
}) {
  const padLat = Math.max(6, (bounds.maxLat - bounds.minLat) * 0.35);
  const padLng = Math.max(8, (bounds.maxLng - bounds.minLng) * 0.35);
  const minLat = bounds.minLat - padLat;
  const maxLat = bounds.maxLat + padLat;
  const minLng = bounds.minLng - padLng;
  const maxLng = bounds.maxLng + padLng;

  const x = (lng: number) => ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * 100;

  return (
    <div className="relative aspect-[16/9] bg-parchment-3/40 overflow-hidden">
      {/* graticule */}
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        {[20, 40, 60, 80].map((p) => (
          <line key={`h${p}`} x1="0" y1={`${p}%`} x2="100%" y2={`${p}%`} stroke="currentColor" className="text-ink/10" />
        ))}
        {[20, 40, 60, 80].map((p) => (
          <line key={`v${p}`} x1={`${p}%`} y1="0" x2={`${p}%`} y2="100%" stroke="currentColor" className="text-ink/10" />
        ))}
      </svg>
      {/* routes between successive sites */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          points={places.map((p) => `${x(p.lng)},${y(p.lat)}`).join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.3"
          strokeDasharray="1.5 1.5"
          className="text-bronze/60"
        />
      </svg>
      {places.map((p) => (
        <div
          key={p.name}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${x(p.lng)}%`, top: `${y(p.lat)}%` }}
        >
          <span className="block h-2.5 w-2.5 rounded-full bg-burgundy border border-parchment shadow" />
          <span className="absolute left-3.5 top-[-4px] whitespace-nowrap font-mono text-[9px] uppercase tracking-widest text-ink-soft">
            {p.name}
          </span>
        </div>
      ))}
    </div>
  );
}
