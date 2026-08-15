import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { GitBranch, Loader2, Play, Sparkles } from "lucide-react";
import { runPitchSimulation } from "@/lib/pitch-simulation.functions";
import { ArchiveLoading } from "@/components/ArchiveLoading";

const PROMPTS = [
  "What if Napoleon had won at Waterloo?",
  "What if the Library of Alexandria survived?",
  "What if India industrialized in 1800?",
  "What if the Roman Empire never fell?",
];

type Analysis = Awaited<ReturnType<ReturnType<typeof useServerFn<typeof runPitchSimulation>>>> extends never ? never : any;

export function PitchSimulator() {
  const [premise, setPremise] = useState("");
  const [region, setRegion] = useState("");
  const [era, setEra] = useState("");
  const [result, setResult] = useState<any>(null);
  const run = useServerFn(runPitchSimulation);

  const mutation = useMutation({
    mutationFn: () => run({ data: { premise, region: region || undefined, era: era || undefined } }),
    onSuccess: setResult,
    onError: () => setResult({ error: "I couldn't complete that simulation just now. Please run it once more." }),
  });

  const analysis = result?.analysis;

  return (
    <div className="grid lg:grid-cols-[340px_1fr] min-h-screen">
      <aside className="border-r border-ink/10 bg-parchment-2/40 p-6 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-2 text-bronze-deep">
          <GitBranch className="h-4 w-4" />
          <span className="eyebrow">The Simulator</span>
        </div>
        <h1 className="serif-display text-4xl mt-3">Alternate History</h1>
        <p className="text-sm text-ink-muted mt-2 leading-relaxed">
          Change one real turning point. HistoryVerse traces plausible consequences without requiring login or database storage.
        </p>

        <div className="mt-6 space-y-3">
          <textarea
            value={premise}
            onChange={(e) => setPremise(e.target.value)}
            placeholder="What if Napoleon had won at Waterloo?"
            className="w-full min-h-[100px] bg-parchment border border-ink/20 px-3 py-2 text-sm font-serif italic focus:outline-none focus:border-bronze resize-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region (optional)" className="bg-parchment border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
            <input value={era} onChange={(e) => setEra(e.target.value)} placeholder="Year/era (optional)" className="bg-parchment border border-ink/20 px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
          </div>
          <button
            onClick={() => premise.trim() && mutation.mutate()}
            disabled={premise.trim().length < 8 || mutation.isPending}
            className="w-full flex items-center justify-center gap-2 bg-ink text-parchment py-2.5 text-sm hover:bg-ink-2 disabled:opacity-40"
          >
            {mutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Simulating…</> : <><Play className="h-4 w-4" /> Run simulation</>}
          </button>
        </div>

        <div className="mt-7">
          <p className="eyebrow mb-2">Try one</p>
          <div className="space-y-2">
            {PROMPTS.map((prompt) => (
              <button key={prompt} onClick={() => setPremise(prompt)} className="w-full text-left text-xs font-serif italic border-b border-ink/10 py-2 hover:text-bronze-deep">
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="overflow-y-auto max-h-screen">
        {mutation.isPending ? (
          <div className="p-10"><ArchiveLoading note="Running the counterfactual" /></div>
        ) : result?.error ? (
          <div className="max-w-2xl mx-auto p-10 font-serif text-lg">{result.error}</div>
        ) : !analysis ? (
          <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-8">
            <div className="w-16 h-16 rounded-full border border-ink/20 flex items-center justify-center mb-6"><Sparkles className="h-6 w-6 text-bronze-deep" /></div>
            <p className="eyebrow">Stateless pitch mode</p>
            <h2 className="serif-display text-5xl mt-3 max-w-xl">Pose a counterfactual. Watch history <em className="text-bronze-deep">branch</em>.</h2>
          </div>
        ) : (
          <article className="max-w-4xl mx-auto px-6 md:px-12 py-12 space-y-10">
            <header className="border-b border-ink/15 pb-8">
              <p className="eyebrow">Scenario report</p>
              <h1 className="serif-display text-5xl mt-3 leading-tight">{analysis.title}</h1>
              <p className="mt-4 font-serif italic text-xl text-ink-2">“{result.premise}”</p>
              <div className="mt-5 flex flex-wrap gap-3 text-xs font-mono uppercase tracking-wider text-bronze-deep">
                <span>Confidence · {analysis.overall_confidence}</span>
                <span>Probability · {analysis.overall_probability_of_this_path}</span>
              </div>
            </header>

            <Section title="Abstract"><p className="text-lg leading-relaxed">{analysis.abstract}</p></Section>
            <Section title="Point of divergence"><p className="leading-relaxed">{analysis.point_of_divergence}</p></Section>

            <Section title="Timeline of consequences">
              <div className="space-y-4">
                {Object.values(analysis.horizons ?? {}).map((item: any, index) => (
                  <div key={index} className="border-l-2 border-bronze pl-4 py-1">
                    <p className="eyebrow">{item.period} · {item.confidence} confidence</p>
                    <p className="font-serif text-xl mt-1">{item.summary}</p>
                    <ul className="mt-2 list-disc pl-5 text-sm text-ink-soft space-y-1">{(item.effects ?? []).map((effect: string) => <li key={effect}>{effect}</li>)}</ul>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Across domains">
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(analysis.domains ?? {}).map(([name, value]) => (
                  <div key={name} className="border border-ink/10 p-4 bg-parchment-2/40">
                    <p className="eyebrow">{name}</p>
                    <p className="mt-2 text-sm leading-relaxed">{String(value)}</p>
                  </div>
                ))}
              </div>
            </Section>

            {analysis.key_variables?.length ? <Section title="Key assumptions">
              <div className="grid md:grid-cols-2 gap-4">{analysis.key_variables.map((item: any) => <div key={item.name} className="border border-ink/10 p-4"><p className="font-serif text-lg">{item.name}</p><p className="text-sm mt-1">{item.why}</p><p className="text-xs italic text-bronze-deep mt-2">Assumption: {item.assumption}</p></div>)}</div>
            </Section> : null}

            {analysis.counter_scenarios?.length ? <Section title="Other plausible branches"><ul className="list-disc pl-5 space-y-2">{analysis.counter_scenarios.map((item: string) => <li key={item}>{item}</li>)}</ul></Section> : null}
          </article>
        )}
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><p className="eyebrow mb-3">{title}</p>{children}</section>;
}
