import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BookMarked, GitBranch, ArrowRight, AlertCircle, GraduationCap, CheckCircle2, ExternalLink } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { getSharedReport } from "@/lib/workspace.functions";
import type { SchoolLearningPack } from "@/lib/school.functions";

type SharedPayload = {
  schoolPack?: SchoolLearningPack;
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
  if (payload.schoolPack) return <SchoolPackPage pack={payload.schoolPack} createdAt={report.created_at} />;

  const scen = payload.scenario;
  const analysis = scen?.analysis;

  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-40" />
      <div className="relative">
        <PublicHeader />

        <article className="max-w-3xl mx-auto px-6 md:px-10 py-12 md:py-16">
          <div className="flex items-center gap-2 text-bronze-deep">
            <GitBranch className="h-4 w-4" />
            <span className="eyebrow">Alternate history · Public report</span>
          </div>
          <h1 className="serif-display text-4xl md:text-6xl mt-4 leading-[1.02]">{report.title}</h1>
          {scen?.premise && (
            <p className="mt-6 font-serif italic text-xl text-ink-2">"{scen.premise}"</p>
          )}
          {report.summary && (
            <p className="mt-8 text-lg text-ink-soft leading-relaxed border-l-2 border-bronze pl-5">{report.summary}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs">
            {analysis?.overall_confidence && <span><span className="eyebrow">Confidence:</span> <em className="font-serif ml-1">{analysis.overall_confidence}</em></span>}
            {analysis?.overall_probability_of_this_path && <span><span className="eyebrow">Probability:</span> <em className="font-serif ml-1">{analysis.overall_probability_of_this_path}</em></span>}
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

        <PublicFooter createdAt={report.created_at} prefix="Report published" />
      </div>
    </div>
  );
}

function SchoolPackPage({ pack, createdAt }: { pack: SchoolLearningPack; createdAt: string }) {
  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-40" />
      <div className="relative">
        <PublicHeader />
        <article className="max-w-4xl mx-auto px-6 md:px-10 py-12 md:py-16">
          <div className="flex items-center gap-2 text-bronze-deep">
            <GraduationCap className="h-4 w-4" />
            <span className="eyebrow">School learning pack · {pack.grade}</span>
          </div>
          <h1 className="serif-display text-4xl md:text-6xl mt-4 leading-[1.02]">{pack.provocative_title}</h1>
          <p className="mt-6 text-lg text-ink-soft leading-relaxed border-l-2 border-bronze pl-5">{pack.short_summary}</p>

          <Sec title="Quick read"><p className="text-[17px] leading-8 text-ink-2">{pack.quick_read}</p></Sec>

          <Sec title="Key ideas">
            <div className="grid md:grid-cols-2 gap-4">
              {pack.key_ideas.map((k, i) => (
                <div key={i} className="border border-ink/12 p-5 bg-parchment-2/30">
                  <p className="font-serif text-xl">{k.title}</p>
                  <p className="text-sm text-ink-soft mt-2 leading-relaxed">{k.explanation}</p>
                  <p className="text-xs text-ink-muted mt-3 italic">Evidence: {k.evidence}</p>
                </div>
              ))}
            </div>
          </Sec>

          {pack.timeline.length > 0 && (
            <Sec title="Timeline">
              <div className="border-l border-bronze/50 ml-2">
                {pack.timeline.map((t, i) => (
                  <div key={i} className="relative pl-7 pb-5 last:pb-0">
                    <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-bronze border-2 border-parchment" />
                    <p className="font-mono text-[11px] uppercase tracking-widest text-bronze-deep">{t.date}</p>
                    <p className="font-serif text-lg mt-1">{t.event}</p>
                    <p className="text-sm text-ink-muted mt-1">{t.why_it_matters}</p>
                  </div>
                ))}
              </div>
            </Sec>
          )}

          {pack.comparison && (
            <Sec title={pack.comparison.title}>
              <div className="overflow-x-auto border border-ink/15">
                <table className="w-full text-sm">
                  <thead className="bg-ink text-parchment"><tr><th className="p-3 text-left">Dimension</th><th className="p-3 text-left">{pack.comparison.left_label}</th><th className="p-3 text-left">{pack.comparison.right_label}</th><th className="p-3 text-left">Takeaway</th></tr></thead>
                  <tbody>{pack.comparison.rows.map((r, i) => <tr key={i} className="border-t border-ink/10 align-top"><td className="p-3 font-medium">{r.dimension}</td><td className="p-3">{r.left}</td><td className="p-3">{r.right}</td><td className="p-3 italic text-ink-muted">{r.takeaway}</td></tr>)}</tbody>
                </table>
              </div>
            </Sec>
          )}

          <section className="mt-12 bg-ink text-parchment p-7">
            <p className="eyebrow text-bronze">Today I learned</p>
            <h2 className="font-serif text-3xl mt-3">{pack.today_i_learned.headline}</h2>
            <p className="mt-4 text-parchment/80 leading-relaxed">{pack.today_i_learned.text}</p>
          </section>

          <Sec title="Quiz">
            <div className="space-y-4">
              {pack.quiz.map((q, i) => (
                <div key={i} className="border border-ink/15 p-5">
                  <p className="font-serif text-lg">{i + 1}. {q.question}</p>
                  <div className="grid sm:grid-cols-2 gap-2 mt-3">
                    {q.options.map((o, oi) => (
                      <div key={oi} className={`border px-3 py-2 text-sm ${oi === q.answer_index ? "border-green-700 bg-green-50" : "border-ink/10"}`}>
                        {oi === q.answer_index && <CheckCircle2 className="inline h-3.5 w-3.5 mr-1" />}{o}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-ink-muted">{q.explanation}</p>
                </div>
              ))}
            </div>
          </Sec>

          <Sec title="Explore this yourself">
            <div className="grid md:grid-cols-2 gap-3">
              {pack.journey.map((j) => (
                <Link key={j.step} to="/auth" className="border border-ink/15 p-5 hover:bg-parchment-2">
                  <p className="font-mono text-[10px] text-bronze-deep">STEP {j.step}</p>
                  <p className="font-serif text-lg mt-2">{j.title}</p>
                  <p className="text-sm italic text-ink-muted mt-2">{j.question}</p>
                </Link>
              ))}
            </div>
          </Sec>

          <Sec title="Teacher-ready extensions">
            <div className="grid md:grid-cols-2 gap-4">
              <Card title="Discussion" text={pack.classroom.discussion_question} />
              <Card title="Activity" text={pack.classroom.activity} />
              <Card title="Project prompt" text={pack.classroom.project_prompt} />
              <Card title="Teacher note" text={pack.classroom.teacher_note} />
            </div>
          </Sec>

          {pack.uncertainties.length > 0 && (
            <Sec title="What is uncertain or debated">
              <div className="space-y-3">{pack.uncertainties.map((u, i) => <div key={i} className="border-l-2 border-bronze pl-4"><p className="font-medium">{u.claim}</p><p className="text-sm text-ink-muted mt-1">{u.note}</p></div>)}</div>
            </Sec>
          )}

          <Sec title="Verified sources">
            <div className="space-y-3">
              {pack.sources.map((s, i) => (
                <a key={`${s.url}-${i}`} href={s.url} target="_blank" rel="noreferrer" className="block border-b border-ink/10 pb-3 hover:text-bronze-deep">
                  <div className="flex gap-3"><BookMarked className="h-4 w-4 mt-1 shrink-0" /><div><p className="font-serif text-lg">{s.title} <ExternalLink className="inline h-3 w-3" /></p><p className="text-xs text-ink-muted mt-1">{s.supports}</p></div></div>
                </a>
              ))}
            </div>
          </Sec>

          <div className="mt-16 border-t border-ink/15 pt-8">
            <p className="eyebrow">Continue the inquiry</p>
            <Link to="/auth" className="mt-4 inline-flex items-center gap-2 bg-ink text-parchment px-6 py-3 rounded-sm hover:bg-ink-2">Explore this yourself <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </article>
        <PublicFooter createdAt={createdAt} prefix="Learning pack published" />
      </div>
    </div>
  );
}

function PublicHeader() {
  return <header className="border-b border-ink/10"><div className="max-w-4xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between"><Link to="/"><BrandMark /></Link><Link to="/auth" className="text-sm bg-ink text-parchment px-4 py-2 rounded-sm hover:bg-ink-2">Try HistoryVerse</Link></div></header>;
}

function PublicFooter({ createdAt, prefix }: { createdAt: string; prefix: string }) {
  return <footer className="border-t border-ink/10 py-8"><div className="max-w-4xl mx-auto px-6 md:px-10 text-xs text-ink-muted flex justify-between"><span>© {new Date().getFullYear()} · HistoryVerse AI</span><span>{prefix} {new Date(createdAt).toLocaleDateString()}</span></div></footer>;
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="serif-display text-2xl text-ink-2 mb-4 pb-2 border-b border-ink/15">{title}</h2>
      {children}
    </section>
  );
}

function Card({ title, text }: { title: string; text: string }) {
  return <div className="border border-ink/15 p-5"><p className="eyebrow">{title}</p><p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p></div>;
}
