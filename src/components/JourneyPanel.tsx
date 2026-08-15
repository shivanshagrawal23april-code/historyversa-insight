import { useMemo } from "react";
import { Compass, Sparkles } from "lucide-react";
import type { AnswerContext } from "@/lib/answer-context";
import type { Journey } from "@/lib/journey.functions";
import { ENTITIES, type Entity } from "@/data/entity-index";
import { useOpenEntity } from "@/components/HistoricalMarkdown";

const BY_NAME = new Map<string, Entity>(
  ENTITIES.flatMap((e) => e.aliases.map((a) => [a.toLowerCase(), e] as const)),
);
const match = (name: string) => BY_NAME.get(name.trim().toLowerCase());

/** People, events and connections the answer surfaced — all explorable. */
export function ConnectedStrip({ ctx, onAsk }: { ctx: AnswerContext; onAsk: (q: string) => void }) {
  const open = useOpenEntity();
  const groups = [
    { title: "People", items: ctx.people, ask: (n: string) => `Give me the historical dossier on ${n}.` },
    { title: "Events", items: ctx.events, ask: (n: string) => `What happened at ${n}, and what did it change?` },
    { title: "Connections", items: ctx.connections, ask: (n: string) => `How does ${n} connect to this story?` },
  ].filter((g) => g.items.length > 0);

  if (!groups.length) return null;

  return (
    <section className="grid gap-6 border-t border-ink/10 pt-6 sm:grid-cols-3">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="eyebrow mb-3">{g.title}</p>
          <ul className="space-y-2.5">
            {g.items.slice(0, 6).map((it) => {
              const ent = match(it.name);
              return (
                <li key={it.name}>
                  <button
                    type="button"
                    onClick={() => (ent ? open(ent) : onAsk(g.ask(it.name)))}
                    className="text-left group"
                  >
                    <span className="font-serif text-[15px] text-ink group-hover:text-bronze-deep transition">
                      {it.name}
                    </span>
                    {it.when && (
                      <span className="ml-2 font-mono text-[9.5px] uppercase tracking-widest text-bronze-deep">
                        {it.when}
                      </span>
                    )}
                    {it.why && <span className="block text-[12.5px] leading-snug text-ink-muted">{it.why}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** Smart next discovery — grounded in real historical relationships. */
export function NextDiscoveries({ ctx, onAsk, disabled }: { ctx: AnswerContext; onAsk: (q: string) => void; disabled?: boolean }) {
  if (!ctx.next.length) return null;
  return (
    <section className="border-t border-ink/10 pt-6">
      <p className="eyebrow mb-3 flex items-center gap-2">
        <Compass className="h-3 w-3 text-bronze-deep" /> Continue the journey
      </p>
      <div className="flex flex-wrap gap-2">
        {ctx.next.map((n) => (
          <button
            key={n.label}
            type="button"
            disabled={disabled}
            onClick={() => onAsk(n.question)}
            className="group border border-ink/20 hover:border-bronze hover:bg-parchment-3/50 disabled:opacity-40 px-3.5 py-2 text-left transition"
          >
            <span className="font-serif italic text-[14px] text-ink-2 group-hover:text-ink">{n.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

const MILESTONES: Array<{ label: string; test: (j: Journey) => boolean; hint: string }> = [
  { label: "Archive Opened", hint: "First discovery recorded", test: (j) => j.total >= 1 },
  { label: "Ancient World Explorer", hint: "8 subjects of antiquity", test: (j) => j.total >= 8 },
  { label: "Empire Explorer", hint: "4 civilizations or dynasties", test: (j) => (j.byKind.civilization ?? 0) + (j.byKind.dynasty ?? 0) >= 4 },
  { label: "Battlefield Scholar", hint: "5 battles reconstructed", test: (j) => (j.byKind.battle ?? 0) >= 5 },
  { label: "Biographer", hint: "10 people discovered", test: (j) => (j.byKind.person ?? 0) >= 10 },
  { label: "Cartographer", hint: "8 historical places", test: (j) => (j.byKind.place ?? 0) >= 8 },
  { label: "Historian of Ideas", hint: "6 ideas or technologies", test: (j) => (j.byKind.idea ?? 0) + (j.byKind.technology ?? 0) >= 6 },
  { label: "Curator", hint: "40 subjects explored", test: (j) => j.total >= 40 },
];

const KIND_ORDER = ["civilization", "dynasty", "period", "person", "event", "battle", "place", "technology", "idea"];

/** "My History Journey" — a persistent, unsentimental record of what has been understood. */
export function JourneyPanel({ journey, onAsk }: { journey: Journey | undefined; onAsk: (q: string) => void }) {
  const open = useOpenEntity();
  const earned = useMemo(() => (journey ? MILESTONES.filter((m) => m.test(journey)) : []), [journey]);
  const nextUp = useMemo(() => (journey ? MILESTONES.find((m) => !m.test(journey)) : undefined), [journey]);

  if (!journey || journey.total === 0) {
    const starters = [
      { label: "Build a civilization map", question: "Compare Rome, the Maurya Empire, and the Mughal Empire as systems of power, economy, technology, and culture." },
      { label: "Follow one turning point", question: "Choose one major turning point in world history and show the causes, the people involved, the evidence, and what changed afterward." },
      { label: "Meet the people behind history", question: "Introduce me to three historical figures whose decisions changed the societies they lived in, and connect their choices to larger institutions." },
    ];
    return (
      <div className="mt-7">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">My history journey</p>
          <span className="font-mono text-[9px] uppercase tracking-widest text-bronze-deep">Begin</span>
        </div>
        <p className="mt-2 font-serif text-[12px] italic leading-snug text-ink-muted">
          Your map starts with the first question. Each answer becomes a milestone, a connection, and a smarter next step.
        </p>
        <div className="mt-4 space-y-2">
          {starters.map((starter) => (
            <button
              key={starter.label}
              type="button"
              onClick={() => onAsk(starter.question)}
              className="group w-full border border-ink/15 px-2.5 py-2 text-left hover:border-bronze hover:bg-parchment-3/40 transition"
            >
              <span className="font-serif text-[13px] text-ink group-hover:text-bronze-deep">{starter.label}</span>
              <span className="block mt-0.5 font-serif text-[10.5px] leading-snug text-ink-muted">Start this thread ↗</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const kinds = KIND_ORDER.filter((k) => (journey.byKind[k] ?? 0) > 0);

  return (
    <div className="mt-7">
      <div className="flex items-baseline justify-between gap-3">
        <p className="eyebrow">My history journey</p>
        <span className="font-mono text-[10px] uppercase tracking-widest text-bronze-deep">
          {journey.total} subjects
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
        {kinds.slice(0, 8).map((k) => (
          <div key={k} className="flex items-baseline justify-between border-b border-ink/10 pb-1">
            <dt className="font-serif text-[12.5px] capitalize text-ink-soft">{k}s</dt>
            <dd className="font-mono text-[11px] text-ink">{journey.byKind[k]}</dd>
          </div>
        ))}
      </dl>

      <p className="eyebrow mt-5 mb-2">Recently discovered</p>
      <div className="flex flex-wrap gap-1.5">
        {journey.entries.slice(0, 14).map((e) => {
          const ent = match(e.name);
          return (
            <button
              key={e.name}
              type="button"
              onClick={() => (ent ? open(ent) : onAsk(`Return to ${e.name} — show me a different side of it.`))}
              className="border border-ink/15 hover:border-bronze px-2 py-1 font-serif text-[12px] text-ink-soft hover:text-ink transition"
              title={e.kind}
            >
              {e.name}
            </button>
          );
        })}
      </div>

      {journey.recommendation && (
        <div className="mt-5 border border-bronze/30 bg-parchment-3/35 p-3">
          <p className="eyebrow flex items-center gap-1.5"><Compass className="h-3 w-3 text-bronze-deep" /> Your next frontier</p>
          <p className="mt-2 font-serif text-[15px] text-ink">{journey.recommendation.label}</p>
          <p className="mt-1 font-serif text-[11.5px] leading-snug italic text-ink-muted">{journey.recommendation.reason}</p>
          <button
            type="button"
            onClick={() => onAsk(journey.recommendation!.question)}
            className="mt-3 w-full border border-ink/20 px-2.5 py-2 text-left font-serif text-[12px] text-ink hover:border-bronze hover:bg-parchment transition"
          >
            Start this thread <span className="text-bronze-deep">↗</span>
          </button>
        </div>
      )}

      {journey.lastQuestion && (
        <p className="mt-4 font-serif text-[11px] italic leading-snug text-ink-muted">
          Your latest inquiry: “{journey.lastQuestion}”
        </p>
      )}

      {earned.length > 0 && (
        <>
          <p className="eyebrow mt-5 mb-2 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-bronze-deep" /> Milestones
          </p>
          <ul className="space-y-1">
            {earned.map((m) => (
              <li key={m.label} className="flex items-baseline gap-2">
                <span className="font-mono text-[9px] text-bronze">◆</span>
                <span><span className="font-serif text-[13px] text-ink">{m.label}</span><span className="block font-serif text-[10.5px] italic text-ink-muted">{m.hint}</span></span>
              </li>
            ))}
          </ul>
          {nextUp && (
            <p className="mt-2 font-serif text-[11.5px] italic text-ink-muted">
              Next: {nextUp.label} — {nextUp.hint}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
