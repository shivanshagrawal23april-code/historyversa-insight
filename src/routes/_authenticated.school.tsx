import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { BookOpenCheck, CheckCircle2, Copy, ExternalLink, GraduationCap, Loader2, Share2, Sparkles, Trophy, XCircle } from "lucide-react";
import { AnswerVisuals } from "@/components/AnswerVisuals";
import { generateSchoolPack, shareSchoolPack, type SchoolLearningPack } from "@/lib/school.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/school")({
  head: () => ({ meta: [{ title: "School Learning Studio — HistoryVerse" }] }),
  component: SchoolStudio,
});

const STARTERS = [
  "Why did the Mauryan Empire become so powerful?",
  "Compare the Roman Republic and Athenian democracy",
  "How did the Industrial Revolution change ordinary life?",
  "Why did the Mughal Empire decline?",
  "What caused World War I?",
  "How did the printing press change Europe?",
];

function SchoolStudio() {
  const generate = useServerFn(generateSchoolPack);
  const share = useServerFn(shareSchoolPack);
  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("Grade 8");
  const [goal, setGoal] = useState<"understand" | "revise" | "project" | "debate" | "exam">("understand");
  const [difficulty, setDifficulty] = useState<"foundation" | "standard" | "advanced">("standard");
  const [pack, setPack] = useState<SchoolLearningPack | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  const genMut = useMutation({
    mutationFn: () => generate({ data: { topic, grade, goal, difficulty } }),
    onSuccess: (data) => {
      setPack(data);
      setAnswers({});
      setSubmitted(false);
      setShareUrl("");
      toast.success("Grounded learning pack ready");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const shareMut = useMutation({
    mutationFn: () => share({ data: { pack: pack! } }),
    onSuccess: ({ slug }) => {
      const url = `${window.location.origin}/r/${slug}`;
      setShareUrl(url);
      navigator.clipboard?.writeText(url).catch(() => undefined);
      toast.success("Public lesson link copied");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const score = useMemo(() => {
    if (!pack) return 0;
    return pack.quiz.reduce((n, q, i) => n + (answers[i] === q.answer_index ? 1 : 0), 0);
  }, [pack, answers]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/15 bg-parchment-2/40">
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-10 md:py-14">
          <div className="flex items-center gap-2 text-bronze-deep"><GraduationCap className="h-4 w-4" /><span className="eyebrow">School Learning Studio</span></div>
          <h1 className="serif-display text-5xl md:text-7xl mt-3 leading-[0.98]">Turn one question into a <em className="text-bronze-deep">lesson journey</em>.</h1>
          <p className="mt-5 max-w-3xl font-serif italic text-lg text-ink-2">Grounded history, timelines, comparisons, quizzes, archival visuals, classroom activities and follow-up exploration — generated together, with verified source links.</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 md:px-12 py-8 grid lg:grid-cols-[330px_1fr] gap-8">
        <aside className="lg:sticky lg:top-6 self-start border border-ink/15 bg-parchment-2/50 p-5">
          <p className="eyebrow">Build a lesson</p>
          <textarea value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ask a historical question…" className="mt-3 w-full min-h-[105px] bg-parchment border border-ink/20 px-3 py-2 font-serif text-[15px] focus:outline-none focus:border-bronze resize-none" />
          <div className="grid grid-cols-2 gap-2 mt-3">
            <select value={grade} onChange={(e) => setGrade(e.target.value)} className="bg-parchment border border-ink/20 px-2 py-2 text-sm">
              {["Grade 5","Grade 6","Grade 7","Grade 8","Grade 9","Grade 10","Grade 11","Grade 12"].map((g) => <option key={g}>{g}</option>)}
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className="bg-parchment border border-ink/20 px-2 py-2 text-sm">
              <option value="foundation">Foundation</option><option value="standard">Standard</option><option value="advanced">Advanced</option>
            </select>
          </div>
          <select value={goal} onChange={(e) => setGoal(e.target.value as typeof goal)} className="mt-2 w-full bg-parchment border border-ink/20 px-2 py-2 text-sm">
            <option value="understand">Understand deeply</option><option value="revise">Revision</option><option value="project">Project work</option><option value="debate">Debate / discussion</option><option value="exam">Exam preparation</option>
          </select>
          <button onClick={() => topic.trim().length >= 3 && genMut.mutate()} disabled={topic.trim().length < 3 || genMut.isPending} className="mt-3 w-full bg-ink text-parchment py-2.5 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
            {genMut.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Researching…</> : <><Sparkles className="h-4 w-4" /> Build grounded lesson</>}
          </button>
          <div className="mt-6"><p className="eyebrow mb-2">Try a question</p><div className="space-y-1.5">{STARTERS.map((s) => <button key={s} onClick={() => setTopic(s)} className="w-full text-left text-xs font-serif italic border-b border-ink/10 pb-1.5 hover:text-bronze-deep">{s}</button>)}</div></div>
          <div className="mt-6 border-t border-ink/15 pt-4 text-[11px] leading-relaxed text-ink-muted">HistoryVerse refuses to publish a school pack if the generation returns no verified grounding sources. Simulations and interpretations should still be treated as such, not as established fact.</div>
        </aside>

        <main className="min-w-0">
          {genMut.isPending ? <Loading /> : !pack ? <Empty /> : (
            <article className="space-y-12">
              <section className="border-b border-ink/15 pb-8">
                <div className="flex items-start justify-between gap-5 flex-wrap">
                  <div className="min-w-0 flex-1"><p className="eyebrow">HistoryVerse · {pack.grade} · {pack.goal}</p><h2 className="serif-display text-4xl md:text-6xl mt-3 leading-[1.02]">{pack.provocative_title}</h2><p className="mt-5 text-lg text-ink-soft leading-relaxed">{pack.short_summary}</p></div>
                  <button onClick={() => shareMut.mutate()} disabled={shareMut.isPending} className="border border-ink/20 px-4 py-2 text-sm flex items-center gap-2 hover:bg-parchment-2"><Share2 className="h-4 w-4" /> Share lesson</button>
                </div>
                {shareUrl && <div className="mt-4 flex items-center gap-2 text-xs border border-bronze/30 bg-parchment-2 p-3"><ExternalLink className="h-3.5 w-3.5" /><span className="truncate flex-1">{shareUrl}</span><button onClick={() => navigator.clipboard.writeText(shareUrl)}><Copy className="h-3.5 w-3.5" /></button></div>}
              </section>

              <Section eyebrow="Quick read" title={pack.title}><p className="text-[17px] leading-8 text-ink-2">{pack.quick_read}</p></Section>

              <Section eyebrow="Core understanding" title="The ideas that matter"><div className="grid md:grid-cols-2 gap-4">{pack.key_ideas.map((k, i) => <div key={i} className="border border-ink/12 bg-parchment-2/35 p-5"><p className="font-serif text-xl">{k.title}</p><p className="mt-2 text-sm leading-relaxed text-ink-soft">{k.explanation}</p><p className="mt-3 pt-3 border-t border-ink/10 text-xs italic text-ink-muted"><strong className="not-italic text-bronze-deep">Evidence:</strong> {k.evidence}</p></div>)}</div></Section>

              {pack.visuals.length > 0 && <AnswerVisuals cacheKey={`school-${pack.id}`} subject={pack.topic} fallbackText={`${pack.title} ${pack.quick_read}`} visuals={pack.visuals.map((v) => ({ concept: v.concept, category: v.category, era: v.era, query: v.query, role: v.role, caption: v.caption }))} />}

              {pack.timeline.length > 0 && <Section eyebrow="Chronology" title="Interactive learning timeline"><div className="border-l border-bronze/50 ml-2">{pack.timeline.map((t, i) => <div key={i} className="relative pl-7 pb-6 last:pb-0"><span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-bronze border-2 border-parchment" /><p className="font-mono text-[11px] tracking-widest uppercase text-bronze-deep">{t.date}</p><p className="font-serif text-xl mt-1">{t.event}</p><p className="text-sm text-ink-muted mt-1">{t.why_it_matters}</p></div>)}</div></Section>}

              {pack.comparison && <Section eyebrow="Compare" title={pack.comparison.title}><div className="overflow-x-auto border border-ink/15"><table className="w-full text-sm"><thead className="bg-ink text-parchment"><tr><th className="text-left p-3">Dimension</th><th className="text-left p-3">{pack.comparison.left_label}</th><th className="text-left p-3">{pack.comparison.right_label}</th><th className="text-left p-3">Takeaway</th></tr></thead><tbody>{pack.comparison.rows.map((r, i) => <tr key={i} className="border-t border-ink/10 align-top"><td className="p-3 font-medium">{r.dimension}</td><td className="p-3">{r.left}</td><td className="p-3">{r.right}</td><td className="p-3 italic text-ink-muted">{r.takeaway}</td></tr>)}</tbody></table></div></Section>}

              <section className="bg-ink text-parchment p-7 md:p-9 relative overflow-hidden"><p className="eyebrow text-bronze">Today I learned</p><h3 className="font-serif text-3xl md:text-4xl mt-3">{pack.today_i_learned.headline}</h3><p className="mt-4 text-parchment/80 leading-relaxed max-w-3xl">{pack.today_i_learned.text}</p><div className="mt-6 text-[10px] font-mono uppercase tracking-[0.2em] text-bronze">HistoryVerse learning card</div></section>

              <Section eyebrow="Knowledge check" title="Quiz score">
                <div className="space-y-5">{pack.quiz.map((q, qi) => <div key={qi} className="border border-ink/15 p-5"><p className="font-serif text-lg"><span className="text-bronze-deep mr-2">{qi + 1}.</span>{q.question}</p><div className="grid sm:grid-cols-2 gap-2 mt-4">{q.options.map((opt, oi) => { const picked = answers[qi] === oi; const correct = submitted && oi === q.answer_index; const wrong = submitted && picked && oi !== q.answer_index; return <button key={oi} disabled={submitted} onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))} className={`text-left border px-3 py-2 text-sm ${correct ? "border-green-700 bg-green-50" : wrong ? "border-red-700 bg-red-50" : picked ? "border-bronze bg-parchment-2" : "border-ink/15"}`}>{correct && <CheckCircle2 className="inline h-3.5 w-3.5 mr-1" />}{wrong && <XCircle className="inline h-3.5 w-3.5 mr-1" />}{opt}</button>})}</div>{submitted && <p className="mt-3 text-xs text-ink-muted">{q.explanation}</p>}</div>)}</div>
                {!submitted ? <button onClick={() => setSubmitted(true)} disabled={Object.keys(answers).length !== pack.quiz.length} className="mt-5 bg-ink text-parchment px-5 py-2.5 disabled:opacity-50">Submit quiz</button> : <div className="mt-5 border-y border-ink/15 py-5 flex items-center gap-4"><Trophy className="h-7 w-7 text-bronze-deep" /><div><p className="eyebrow">Your result</p><p className="font-serif text-3xl">{score} / {pack.quiz.length}</p></div></div>}
              </Section>

              <Section eyebrow="Personalized journey" title="Where to explore next"><div className="grid md:grid-cols-2 gap-3">{pack.journey.map((j) => <Link key={j.step} to={`/${j.route}` as never} search={{ q: j.question } as never} className="group border border-ink/15 p-5 hover:bg-parchment-2"><p className="font-mono text-[10px] text-bronze-deep">STEP {j.step}</p><p className="font-serif text-xl mt-2">{j.title}</p><p className="text-sm text-ink-muted mt-2 italic">{j.question}</p></Link>)}</div></Section>

              <Section eyebrow="For the classroom" title="Teacher-ready extensions"><div className="grid md:grid-cols-2 gap-4"><ClassCard title="Discussion" text={pack.classroom.discussion_question} /><ClassCard title="Activity" text={pack.classroom.activity} /><ClassCard title="Project prompt" text={pack.classroom.project_prompt} /><ClassCard title="Teacher note" text={pack.classroom.teacher_note} /></div></Section>

              {pack.uncertainties.length > 0 && <Section eyebrow="Historical caution" title="What is uncertain or debated"><div className="space-y-3">{pack.uncertainties.map((u, i) => <div key={i} className="border-l-2 border-bronze pl-4"><p className="font-medium">{u.claim}</p><p className="text-sm text-ink-muted mt-1">{u.note}</p></div>)}</div></Section>}

              <Section eyebrow="Verified sources" title="Check the evidence"><div className="space-y-3">{pack.sources.map((s, i) => <a key={`${s.url}-${i}`} href={s.url} target="_blank" rel="noreferrer" className="block border-b border-ink/10 pb-3 hover:text-bronze-deep"><div className="flex items-start gap-3"><BookOpenCheck className="h-4 w-4 mt-1 shrink-0" /><div><p className="font-serif text-lg">{s.title}</p><p className="text-xs text-ink-muted mt-1">{s.supports}</p></div></div></a>)}</div></Section>
            </article>
          )}
        </main>
      </div>
    </div>
  );
}

function Empty() { return <div className="min-h-[65vh] flex items-center justify-center text-center"><div className="max-w-xl"><GraduationCap className="h-10 w-10 mx-auto text-bronze-deep" /><p className="eyebrow mt-5">A school-first HistoryVerse experience</p><h2 className="serif-display text-4xl md:text-5xl mt-3">Ask one good question.</h2><p className="mt-4 text-ink-muted leading-relaxed">HistoryVerse will turn it into an evidence-grounded explanation, visual archive, timeline, comparison, quiz, classroom activity and next-step journey.</p></div></div> }
function Loading() { return <div className="min-h-[65vh] flex items-center justify-center text-center"><div><Loader2 className="h-9 w-9 animate-spin mx-auto text-bronze-deep" /><p className="font-serif italic text-xl mt-5">Searching the archive and building the lesson…</p><p className="text-xs text-ink-muted mt-2">The pack is rejected if verified grounding sources are unavailable.</p></div></div> }
function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) { return <section><p className="eyebrow">{eyebrow}</p><h3 className="serif-display text-3xl md:text-4xl mt-2 mb-5">{title}</h3>{children}</section> }
function ClassCard({ title, text }: { title: string; text: string }) { return <div className="border border-ink/15 p-5"><p className="eyebrow">{title}</p><p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p></div> }
