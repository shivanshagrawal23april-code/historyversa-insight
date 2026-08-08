import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, useRef, useEffect } from "react";
import { GitBranch, Loader2, Sparkles, Trash2, Play, BookMarked, AlertCircle, Share2, Copy, Check, CornerDownRight } from "lucide-react";
import { HistoricalMarkdown } from "@/components/HistoricalMarkdown";
import { AnswerVisuals } from "@/components/AnswerVisuals";
import { ArchiveLoading } from "@/components/ArchiveLoading";

import { runSimulation, listScenarios, getScenario, deleteScenario } from "@/lib/ai.functions";
import { shareScenario } from "@/lib/workspace.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/simulate")({
  head: () => ({ meta: [{ title: "Alternate History Simulator — HistoryVerse AI" }] }),
  component: Simulator,
});

const PROMPTS = [
  "What if World War I never happened?",
  "What if Napoleon had won at Waterloo?",
  "What if the Library of Alexandria survived?",
  "What if India industrialized in 1800?",
  "What if the Soviet Union never collapsed?",
  "What if the Ottomans took Vienna in 1683?",
  "What if the printing press was invented in China first?",
  "What if the Roman Empire never fell?",
];

type Analysis = {
  title?: string;
  abstract?: string;
  point_of_divergence?: string;
  key_variables?: Array<{ name: string; why: string; assumption: string }>;
  horizons?: Record<string, { period: string; summary: string; effects: string[]; confidence: string }>;
  domains?: Record<string, string>;
  competing_interpretations?: Array<{ school: string; claim: string }>;
  counter_scenarios?: string[];
  overall_confidence?: string;
  overall_probability_of_this_path?: string;
  sources?: Array<{ kind: string; citation: string; relevance: string }>;
  visuals?: Array<{ concept: string; category?: string; era?: string; query?: string; role?: string; caption?: string }>;
  raw?: string;
  parse_error?: boolean;
  error?: string;
};

function Simulator() {
  const [premise, setPremise] = useState("");
  const [region, setRegion] = useState("");
  const [era, setEra] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const qc = useQueryClient();

  const list = useServerFn(listScenarios);
  const get = useServerFn(getScenario);
  const run = useServerFn(runSimulation);
  const del = useServerFn(deleteScenario);

  const { data: scenarios = [] } = useQuery({ queryKey: ["scenarios"], queryFn: () => list() });
  const { data: selected } = useQuery({
    queryKey: ["scenario", selectedId],
    queryFn: () => get({ data: { id: selectedId! } }),
    enabled: !!selectedId,
  });

  const runMut = useMutation({
    mutationFn: () => run({ data: { premise, region: region || undefined, era: era || undefined } }),
    onSuccess: (row) => {
      toast.success("Simulation complete");
      setPremise(""); setRegion(""); setEra("");
      setSelectedId(row.id);
      qc.invalidateQueries({ queryKey: ["scenarios"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: (_, id) => {
      if (selectedId === id) setSelectedId(null);
      qc.invalidateQueries({ queryKey: ["scenarios"] });
    },
  });

  const analysis = (selected?.analysis ?? null) as Analysis | null;

  function branchFrom(parentTitle: string, parentPremise: string) {
    setPremise(`Building on "${parentTitle}" — what if instead, ${parentPremise.replace(/[?.]$/, "").toLowerCase()}, but …`);
    setSelectedId(null);
    requestAnimationFrame(() => {
      promptRef.current?.focus();
      promptRef.current?.setSelectionRange(promptRef.current.value.length, promptRef.current.value.length);
      promptRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <div className="grid lg:grid-cols-[340px_1fr] min-h-screen">
      {/* Left: history + prompt */}
      <div className="border-r border-ink/10 bg-parchment-2/40 p-6 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-2 text-bronze-deep">
          <GitBranch className="h-4 w-4" />
          <span className="eyebrow">The Simulator</span>
        </div>
        <h1 className="serif-display text-4xl mt-3">Alternate History</h1>
        <p className="text-sm text-ink-muted mt-2 leading-relaxed">
          State a premise. The simulator reasons across horizons — with confidence, dissent, and sources.
        </p>

        <div className="mt-6 space-y-3">
          <div>
            <label className="eyebrow block mb-1.5">Premise</label>
            <textarea
              ref={promptRef}
              value={premise}
              onChange={(e) => setPremise(e.target.value)}
              placeholder="What if Napoleon had won at Waterloo?"
              className="w-full min-h-[90px] bg-parchment border border-ink/20 rounded-sm px-3 py-2 text-sm font-serif italic text-ink-2 focus:outline-none focus:border-bronze resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region (opt.)" className="bg-parchment border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
            <input value={era} onChange={(e) => setEra(e.target.value)} placeholder="Year/era (opt.)" className="bg-parchment border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
          </div>
          <button
            onClick={() => premise.trim() && runMut.mutate()}
            disabled={!premise.trim() || runMut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-ink text-parchment rounded-sm py-2.5 text-sm hover:bg-ink-2 transition disabled:opacity-50"
          >
            {runMut.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Simulating…</> : <><Play className="h-4 w-4" /> Run simulation</>}
          </button>
        </div>

        <div className="mt-6">
          <p className="eyebrow mb-2">Try one of these</p>
          <div className="flex flex-wrap gap-1.5">
            {PROMPTS.map((p) => (
              <button key={p} onClick={() => setPremise(p)} className="text-[11px] font-serif italic bg-parchment border border-ink/15 hover:border-bronze hover:text-bronze-deep rounded-full px-3 py-1 transition">
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <p className="eyebrow mb-3">Recent simulations</p>
          {scenarios.length === 0 ? (
            <p className="text-xs text-ink-muted italic">No simulations yet.</p>
          ) : (
            <ul className="space-y-1">
              {scenarios.map((s) => (
                <li key={s.id} className="group flex items-start gap-2">
                  <button
                    onClick={() => setSelectedId(s.id)}
                    className={`flex-1 text-left px-2.5 py-2 rounded-sm border text-xs transition ${selectedId === s.id ? "bg-ink text-parchment border-ink" : "border-transparent hover:border-ink/15 hover:bg-parchment-3/50 text-ink-soft"}`}
                  >
                    <div className="font-serif italic text-sm leading-snug line-clamp-2">{s.title}</div>
                    <div className="text-[10px] font-mono mt-1 opacity-70">{new Date(s.created_at).toLocaleDateString()}</div>
                  </button>
                  <button onClick={() => delMut.mutate(s.id)} className="opacity-0 group-hover:opacity-100 p-1 text-ink-muted hover:text-destructive"><Trash2 className="h-3 w-3" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right: report */}
      <div className="overflow-y-auto max-h-screen">
        {runMut.isPending ? (
          <div className="p-10"><ArchiveLoading note="Running the counterfactual" /></div>
        ) : !selectedId ? (
          <EmptyState />
        ) : !selected ? (

          <div className="p-10"><ArchiveLoading note="Retrieving the scenario" /></div>
        ) : (
          <ScenarioReport scenarioId={selected.id} analysis={analysis} title={selected.title} premise={selected.premise} onBranch={branchFrom} />
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-8">
      <div className="w-16 h-16 rounded-full border border-ink/20 flex items-center justify-center mb-6">
        <Sparkles className="h-6 w-6 text-bronze-deep" />
      </div>
      <p className="eyebrow">Volume I · Manuscript unopened</p>
      <h2 className="serif-display text-4xl md:text-5xl mt-3 max-w-xl">
        Pose a counterfactual. Watch history <em className="text-bronze-deep">branch</em>.
      </h2>
      <p className="mt-4 text-ink-muted max-w-md text-sm leading-relaxed">
        The simulator draws on historical evidence, economic and political models, and scholarly consensus to project alternate paths across a century — with confidence and dissent.
      </p>
    </div>
  );
}

function ScenarioReport({ scenarioId, analysis, title, premise, onBranch }: { scenarioId: string; analysis: Analysis | null; title: string; premise: string; onBranch: (t: string, p: string) => void }) {
  if (!analysis) return null;
  if (analysis.error) {
    return (
      <div className="max-w-3xl mx-auto p-10">
        <div className="flex items-start gap-3 bg-parchment-2 border border-destructive/30 p-5 rounded-sm">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
          <div>
            <p className="font-medium text-ink">Simulation failed</p>
            <p className="text-sm text-ink-muted mt-1">{analysis.error}</p>
          </div>
        </div>
      </div>
    );
  }
  if (analysis.parse_error) {
    return (
      <div className="max-w-3xl mx-auto p-10 markdown-body">
        <p className="eyebrow">Raw response</p>
        <h1>{title}</h1>
        <HistoricalMarkdown>{analysis.raw ?? ""}</HistoricalMarkdown>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-6 md:px-12 py-10 md:py-14">
      {/* Header */}
      <header className="border-b border-ink/15 pb-8">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Scenario report</p>
            <h1 className="serif-display text-4xl md:text-5xl mt-3 leading-tight">{analysis.title ?? title}</h1>
            <p className="mt-4 font-serif italic text-xl text-ink-2 leading-snug">"{premise}"</p>
          </div>
          <ReportActions scenarioId={scenarioId} onBranch={() => onBranch(analysis.title ?? title, premise)} />
        </div>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs">
          {analysis.overall_confidence && <Badge label="Confidence" value={analysis.overall_confidence} />}
          {analysis.overall_probability_of_this_path && <Badge label="Probability of this path" value={analysis.overall_probability_of_this_path} />}
        </div>
      </header>

      {analysis.horizons && <HorizonSpine horizons={analysis.horizons} />}


      {analysis.abstract && (
        <section className="mt-10">
          <p className="eyebrow">Abstract</p>
          <p className="mt-2 text-lg text-ink-2 leading-relaxed">{analysis.abstract}</p>
        </section>
      )}

      {analysis.visuals?.length ? (
        <div className="mt-10">
          <AnswerVisuals
            cacheKey={`scenario-${scenarioId}`}
            subject={analysis.title ?? title}
            fallbackText={`${title} ${premise}`}
            visuals={analysis.visuals
              .filter((v) => v.concept)
              .map((v) => ({
                concept: v.concept,
                category: (v.category ?? "scene").toLowerCase(),
                era: v.era,
                query: v.query ?? v.concept,
                role: (v.role ?? "context").toLowerCase(),
                caption: v.caption,
              }))}
          />
        </div>
      ) : null}


      {analysis.point_of_divergence && (
        <Section title="Point of divergence">
          <p className="text-ink-soft leading-relaxed">{analysis.point_of_divergence}</p>
        </Section>
      )}

      {analysis.key_variables?.length ? (
        <Section title="Key variables">
          <div className="grid md:grid-cols-2 gap-3">
            {analysis.key_variables.map((v, i) => (
              <div key={i} className="bg-parchment-2/50 border border-ink/10 rounded-sm p-4">
                <p className="font-serif text-lg text-ink">{v.name}</p>
                <p className="text-xs text-ink-muted mt-1 leading-relaxed">{v.why}</p>
                <p className="text-xs italic text-bronze-deep mt-2">Assumption: {v.assumption}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Horizons rendered above via <HorizonSpine /> */}


      {analysis.domains && (
        <Section title="Across domains">
          <div className="grid md:grid-cols-2 gap-3">
            {Object.entries(analysis.domains).map(([k, v]) => (
              <div key={k} className="border border-ink/10 rounded-sm p-4 bg-parchment">
                <p className="eyebrow mb-2">{k}</p>
                <p className="text-sm text-ink-soft leading-relaxed">{v}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {analysis.competing_interpretations?.length ? (
        <Section title="Where scholars disagree">
          <div className="space-y-3">
            {analysis.competing_interpretations.map((c, i) => (
              <div key={i} className="border-l-2 border-bronze pl-4 py-1">
                <p className="font-serif text-lg text-ink">{c.school}</p>
                <p className="text-sm text-ink-soft mt-1">{c.claim}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {analysis.counter_scenarios?.length ? (
        <Section title="Counter-scenarios">
          <ul className="space-y-2 text-ink-soft">
            {analysis.counter_scenarios.map((c, i) => <li key={i} className="flex gap-3"><span className="font-mono text-bronze-deep">{String(i + 1).padStart(2, "0")}</span>{c}</li>)}
          </ul>
        </Section>
      ) : null}

      {analysis.sources?.length ? (
        <Section title="Sources & evidence">
          <div className="space-y-3">
            {analysis.sources.map((s, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <BookMarked className="h-4 w-4 text-bronze-deep shrink-0 mt-0.5" />
                <div>
                  <p className="text-ink"><span className="uppercase text-[10px] tracking-wider text-bronze-deep mr-2">{s.kind}</span>{s.citation}</p>
                  <p className="text-xs text-ink-muted italic mt-1">{s.relevance}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="serif-display text-2xl text-ink-2 mb-4 pb-2 border-b border-ink/15">{title}</h2>
      {children}
    </section>
  );
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="eyebrow">{label}</span>
      <span className="font-serif italic text-ink">{value}</span>
    </div>
  );
}

function ReportActions({ scenarioId, onBranch }: { scenarioId: string; onBranch: () => void }) {
  const shareFn = useServerFn(shareScenario);
  const [copied, setCopied] = useState(false);
  const share = useMutation({
    mutationFn: () => shareFn({ data: { scenarioId } }),
    onSuccess: async (res) => {
      const url = `${window.location.origin}/r/${res.slug}`;
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        toast.success("Public link copied", { description: url });
        setTimeout(() => setCopied(false), 2200);
      } catch {
        toast.success("Report published", { description: url });
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        onClick={onBranch}
        title="Branch a follow-up scenario from this one"
        className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest border border-ink/25 hover:border-bronze hover:text-bronze-deep px-3 py-2 transition"
      >
        <CornerDownRight className="h-3 w-3" /> Branch
      </button>
      <button
        onClick={() => share.mutate()}
        disabled={share.isPending}
        title="Publish a public share link"
        className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest bg-ink text-parchment hover:bg-ink-2 px-3 py-2 transition disabled:opacity-50"
      >
        {share.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : copied ? <Check className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
        {copied ? "Copied" : "Share"}
      </button>
    </div>
  );
}

// A visual chronology of horizons rendered as an engraved timeline spine.
function HorizonSpine({ horizons }: { horizons: NonNullable<Analysis["horizons"]> }) {
  const entries = Object.entries(horizons);
  const [hover, setHover] = useState<number | null>(null);
  const conf = (c?: string) => c === "high" ? 1 : c === "medium" ? 0.6 : c === "low" ? 0.3 : 0.5;

  useEffect(() => setHover(null), [horizons]);

  return (
    <section className="mt-10 -mx-2 md:mx-0">
      <div className="flex items-baseline justify-between mb-4 px-2">
        <p className="eyebrow">Chronology of consequence</p>
        <p className="text-[10px] font-mono uppercase tracking-widest text-ink-muted">
          Height = confidence · Hover a marker
        </p>
      </div>
      <div className="relative border border-ink/15 bg-parchment-2/40 px-4 md:px-8 pt-14 pb-6 folio-corner">
        {/* Horizon rail */}
        <div className="relative h-24">
          {/* Baseline rule */}
          <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-ink/25" />
          {/* Ticks */}
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${entries.length}, minmax(0, 1fr))` }}>
            {entries.map(([k, h], i) => {
              const height = 26 + conf(h.confidence) * 36;
              const active = hover === i;
              return (
                <button
                  key={k}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  className="relative group focus:outline-none"
                  aria-label={h.period}
                >
                  {/* vertical mark */}
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-full block w-px transition-all ${active ? "bg-bronze" : "bg-ink/40 group-hover:bg-bronze"}`}
                    style={{ height: `${height}px` }}
                  />
                  {/* dot */}
                  <span className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full border-2 border-parchment transition ${active ? "bg-bronze-deep scale-110" : "bg-ink group-hover:bg-bronze-deep"}`} />
                  {/* period label */}
                  <span className={`absolute left-1/2 -translate-x-1/2 top-[calc(50%+14px)] text-[10px] font-mono uppercase tracking-widest whitespace-nowrap ${active ? "text-bronze-deep" : "text-ink-muted"}`}>
                    {h.period}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail card */}
        <div className="mt-8 border-t border-ink/15 pt-5 min-h-[110px] ink-bleed-in" key={hover ?? -1}>
          {hover === null ? (
            <p className="font-serif italic text-ink-muted text-sm">
              Hover or focus any horizon marker to inspect its projected effects and confidence.
            </p>
          ) : (
            <div>
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-bronze-deep">{entries[hover][1].period}</span>
                {entries[hover][1].confidence && (
                  <span className="text-[10px] uppercase tracking-widest text-ink-muted">{entries[hover][1].confidence} confidence</span>
                )}
              </div>
              <p className="mt-2 text-ink-2 leading-relaxed">{entries[hover][1].summary}</p>
              {entries[hover][1].effects?.length ? (
                <ul className="mt-3 grid md:grid-cols-2 gap-x-6 gap-y-1 text-sm text-ink-soft">
                  {entries[hover][1].effects.map((e, i) => (
                    <li key={i} className="flex gap-2"><span className="mt-2 w-1 h-1 rounded-full bg-bronze shrink-0" />{e}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

