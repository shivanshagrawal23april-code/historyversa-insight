import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BookMarked, GitBranch, ArrowRight, AlertCircle } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { getSharedReport } from "@/lib/workspace.functions";

type SharedPayload = {
  scenario?: {
    id: string;
    title: string;
    premise: string;
    analysis?: {
      title?: string;
      abstract?: string;
      point_of_divergence?: string;
      horizons?: Record<string, { period: string; summary: string; effects: string[]; confidence: string }>;
      domains?: Record<string, string>;
      competing_interpretations?: Array<{ school: string; claim: string }>;
      counter_scenarios?: string[];
      overall_confidence?: string;
      overall_probability_of_this_path?: string;
      sources?: Array<{ kind: string; citation: string; relevance: string }>;
    };
  };
};

export const Route = createFileRoute("/r/$slug")({
  loader: async ({ params }) => {
    const report = await getSharedReport({ data: { slug: params.slug } });
    if (!report) throw notFound();
    return { report };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Report not found — HistoryVerse AI" }, { name: "robots", content: "noindex" }] };
    const r = loaderData.report;
    const desc = r.summary?.slice(0, 155) || "A HistoryVerse AI research report.";
    return {
      meta: [
        { title: `${r.title} — HistoryVerse AI` },
        { name: "description", content: desc },
        { property: "og:title", content: r.title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: () => (
    <div className="min-h-screen bg-parchment text-ink flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <AlertCircle className="h-8 w-8 text-destructive mx-auto" />
        <h1 className="serif-display text-3xl mt-4">Report unavailable</h1>
        <p className="text-ink-muted mt-3">This link may have been removed or does not exist.</p>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 text-bronze-deep hover:underline">
          Return to HistoryVerse <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  ),
  notFoundComponent: () => (
    <div className="min-h-screen bg-parchment text-ink flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <h1 className="serif-display text-4xl">Report not found</h1>
        <p className="text-ink-muted mt-3">The report you're looking for doesn't exist.</p>
        <Link to="/" className="mt-6 inline-flex items-center gap-2 text-bronze-deep hover:underline">
          Return home <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  ),
  component: SharedReportPage,
});

function SharedReportPage() {
  const { report } = Route.useLoaderData();
  const payload = report.payload as SharedPayload;
  const scen = payload.scenario;
  const analysis = scen?.analysis;

  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-40" />
      <div className="relative">
        <header className="border-b border-ink/10 bg-parchment/90 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-5 md:px-10 h-16 flex items-center justify-between">
            <Link to="/"><BrandMark /></Link>
            <div className="flex items-center gap-5">
              <span className="hidden sm:inline museum-label">Public folio · {new Date(report.created_at).getFullYear()}</span>
              <Link to="/" className="text-xs uppercase tracking-[0.18em] bg-ink text-parchment px-4 py-2 rounded-sm hover:bg-ink-2">Begin inquiry</Link>
            </div>
          </div>
        </header>

        <article className="max-w-6xl mx-auto px-5 md:px-10 pb-20">
          <section className="relative isolate overflow-hidden bg-obsidian text-parchment -mx-5 md:mx-0 px-6 md:px-12 py-14 md:py-24 mt-0 min-h-[520px] flex items-end">
            <div className="absolute inset-0 opacity-25 paper-grain" />
            <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border border-gold/30" />
            <div className="absolute right-16 top-20 h-56 w-56 rounded-full border border-gold/15" />
            <div className="relative max-w-4xl">
              <div className="flex items-center gap-3 text-gold">
                <GitBranch className="h-4 w-4" />
                <span className="museum-label">Alternate history · Public report</span>
              </div>
              <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.32em] text-stone">HistoryVerse / dossier {report.id?.slice(0, 6) ?? "001"}</p>
              <h1 className="serif-display gilt-press text-5xl sm:text-7xl md:text-9xl leading-[0.82] max-w-5xl mt-4 text-balance">{report.title}</h1>
              {scen?.premise && <p className="mt-8 max-w-2xl font-serif italic text-xl md:text-2xl text-parchment/80 leading-relaxed">{scen.premise}</p>}
            </div>
          </section>

          <div className="grid lg:grid-cols-[1.35fr_0.65fr] gap-8 md:gap-12 mt-10 items-start">
            <div>
              <p className="museum-label mb-3">The brief</p>
              {report.summary && <p className="font-serif text-2xl md:text-3xl text-ink-2 leading-tight">{report.summary}</p>}
            </div>
            <aside className="border-y border-ink/20 py-4 grid grid-cols-2 gap-4">
              {analysis?.overall_confidence && <div><span className="museum-label">Confidence</span><p className="font-serif text-lg mt-1">{analysis.overall_confidence}</p></div>}
              {analysis?.overall_probability_of_this_path && <div><span className="museum-label">Probability</span><p className="font-serif text-lg mt-1">{analysis.overall_probability_of_this_path}</p></div>}
            </aside>
          </div>

          {analysis?.point_of_divergence && (
            <Sec title="Point of divergence">
              <p className="text-ink-soft leading-relaxed">{analysis.point_of_divergence}</p>
            </Sec>
          )}

          {analysis?.horizons && (
            <Sec title="Horizons">
              <div className="space-y-4">
                {Object.entries(analysis.horizons).map(([k, h]) => (
                  <div key={k} className="grid md:grid-cols-[110px_1fr] gap-4 py-4 border-b border-ink/10 last:border-none">
                    <div>
                      <p className="font-mono text-xs text-bronze-deep uppercase tracking-wider">{h.period}</p>
                      {h.confidence && <p className="mt-1 text-[10px] uppercase tracking-wider text-ink-muted">{h.confidence} conf.</p>}
                    </div>
                    <div>
                      <p className="text-ink-2 leading-relaxed">{h.summary}</p>
                      {h.effects?.length ? (
                        <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                          {h.effects.map((e, i) => (
                            <li key={i} className="flex gap-2"><span className="w-1 h-1 rounded-full bg-bronze mt-2 shrink-0" />{e}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </Sec>
          )}

          {analysis?.competing_interpretations?.length ? (
            <Sec title="Where scholars disagree">
              <div className="space-y-3">
                {analysis.competing_interpretations.map((c, i) => (
                  <div key={i} className="border-l-2 border-bronze pl-4 py-1">
                    <p className="font-serif text-lg">{c.school}</p>
                    <p className="text-sm text-ink-soft mt-1">{c.claim}</p>
                  </div>
                ))}
              </div>
            </Sec>
          ) : null}

          {analysis?.sources?.length ? (
            <Sec title="Sources">
              <div className="space-y-3">
                {analysis.sources.map((s, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <BookMarked className="h-4 w-4 text-bronze-deep shrink-0 mt-0.5" />
                    <div>
                      <p><span className="uppercase text-[10px] tracking-wider text-bronze-deep mr-2">{s.kind}</span>{s.citation}</p>
                      <p className="text-xs text-ink-muted italic mt-1">{s.relevance}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Sec>
          ) : null}

          <div className="mt-16 border-t border-ink/15 pt-8">
            <p className="eyebrow">Continue the inquiry</p>
            <Link to="/auth" className="mt-4 inline-flex items-center gap-2 bg-ink text-parchment px-6 py-3 rounded-sm hover:bg-ink-2">
              Run your own scenario <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        <footer className="border-t border-ink/10 py-8">
          <div className="max-w-4xl mx-auto px-6 md:px-10 text-xs text-ink-muted flex justify-between">
            <span>© {new Date().getFullYear()} · HistoryVerse AI</span>
            <span>Report published {new Date(report.created_at).toLocaleDateString()}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-16 md:mt-20 grid lg:grid-cols-[160px_1fr] gap-6 md:gap-10">
      <div className="lg:pt-2">
        <p className="museum-label">Chapter</p>
        <h2 className="serif-display text-3xl text-ink-2 mt-1">{title}</h2>
      </div>
      <div className="border-t border-ink/20 pt-5">{children}</div>
    </section>
  );
}
