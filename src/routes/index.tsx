import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, GitBranch, Landmark, MessageSquare, Scale, Users, Clock, Globe2, Telescope } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({ component: Landing });

const MODES = [
  { icon: GitBranch, name: "Alternate History", desc: "Run counterfactuals with cause-and-effect chains across 5 · 10 · 25 · 50 · 100 year horizons.", ex: "What if the Roman Empire never fell?" },
  { icon: BookOpen, name: "Historical Explorer", desc: "Ask anything about real history and receive sourced, structured, evidence-graded answers.", ex: "The economics of the Silk Road, 200 BCE–1400 CE" },
  { icon: MessageSquare, name: "Figure Chat", desc: "Converse with grounded personas of historical figures — Napoleon, Ashoka, Curie, Ibn Khaldun.", ex: "Interview Ashoka after the Kalinga war" },
  { icon: Landmark, name: "Civilization Builder", desc: "Simulate civilizations across geography, economy, religion, and technology.", ex: "Build a maritime empire from the Deccan, 1500 CE" },
  { icon: Globe2, name: "Nation Simulator", desc: "Model modern states under altered constitutions, borders, or economic doctrines.", ex: "USSR that adopted market reforms in 1965" },
  { icon: Scale, name: "Geopolitical Analysis", desc: "Decompose treaties, wars, and rivalries with structured multi-actor reasoning.", ex: "Why did the Congress of Vienna hold for 40 years?" },
  { icon: Users, name: "Historical Debate", desc: "Stage rigorous multi-position debates between schools of historiography.", ex: "Was the Industrial Revolution avoidable?" },
  { icon: Clock, name: "Timeline Explorer", desc: "Trace any era, region, or theme through a navigable chronology.", ex: "Global epidemics, 1300–1920" },
  { icon: Telescope, name: "Future Projection", desc: "Project 25–100 years forward using historical priors and current trends.", ex: "Post-hydrocarbon geopolitics of the Gulf" },
];

const QUESTIONS = [
  "What if World War I never happened?",
  "What if Napoleon had won at Waterloo?",
  "What if India industrialized in 1800?",
  "What if the Soviet Union never collapsed?",
  "What if the printing press was invented in China first?",
  "What if the Library of Alexandria survived?",
  "What if the Ottomans took Vienna in 1683?",
  "What if the Internet had never been invented?",
];

function Landing() {
  const { session } = useAuth();
  const cta = session ? { to: "/simulate", label: "Enter the laboratory" } : { to: "/auth", label: "Enter the laboratory" };

  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-40" />
      <div className="relative">
        <header className="border-b border-ink/10">
          <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
            <BrandMark />
            <nav className="hidden md:flex items-center gap-8 text-sm text-ink-soft">
              <a href="#modes" className="hover:text-ink">Modes</a>
              <a href="#method" className="hover:text-ink">Method</a>
              <a href="#questions" className="hover:text-ink">Questions</a>
            </nav>
            <div className="flex items-center gap-3">
              {session ? (
                <Link to="/simulate" className="text-sm rounded-sm bg-ink text-parchment px-4 py-2 hover:bg-ink-2">Open workspace</Link>
              ) : (
                <>
                  <Link to="/auth" className="text-sm text-ink-soft hover:text-ink hidden sm:inline">Sign in</Link>
                  <Link to="/auth" className="text-sm rounded-sm bg-ink text-parchment px-4 py-2 hover:bg-ink-2">Begin</Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* HERO */}
        <section className="max-w-7xl mx-auto px-6 md:px-10 pt-16 md:pt-28 pb-20">
          <div className="grid md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-8">
              <p className="eyebrow">Volume I · Historical Intelligence</p>
              <h1 className="serif-display mt-5 text-[52px] md:text-[92px] leading-[0.95]">
                What if history<br/>
                <em className="text-bronze-deep">had gone otherwise?</em>
              </h1>
              <p className="mt-8 text-lg md:text-xl text-ink-soft max-w-2xl leading-relaxed">
                HistoryVerse AI is a research-grade platform for exploring, analyzing, and simulating history.
                Ask what actually happened. Simulate what might have. Every answer is grounded in evidence, reasoned across horizons, and marked with confidence.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link to={cta.to} className="inline-flex items-center gap-2 bg-ink text-parchment px-6 py-3.5 text-sm font-medium rounded-sm hover:bg-ink-2 transition">
                  {cta.label} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/auth" className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink border-b border-ink/20 pb-0.5">
                  <Compass className="h-4 w-4" /> No account? Take the tour
                </Link>
              </div>
            </div>
            <aside className="md:col-span-4 md:pl-6 md:border-l border-ink/15">
              <p className="eyebrow">A note on method</p>
              <p className="mt-4 font-serif italic text-xl text-ink-2 leading-snug">
                "Where evidence exists we cite it. Where scholars disagree we say so. Where we project, we mark the confidence and the assumptions."
              </p>
              <div className="rule-ornament text-ink/30 my-6" />
              <ul className="text-sm text-ink-muted space-y-2">
                <li>· Sources & citations on every claim</li>
                <li>· Fact / interpretation / projection labels</li>
                <li>· Confidence bands and dissent notes</li>
                <li>· 5 · 10 · 25 · 50 · 100 year causal horizons</li>
              </ul>
            </aside>
          </div>
        </section>

        {/* QUESTIONS TICKER */}
        <section id="questions" className="border-y border-ink/10 bg-parchment-2/60">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
            <p className="eyebrow">Questions the laboratory has been asked</p>
            <div className="mt-6 grid md:grid-cols-2 gap-x-12 gap-y-3">
              {QUESTIONS.map((q, i) => (
                <div key={i} className="flex items-baseline gap-3 py-2 border-b border-ink/8 last:border-none">
                  <span className="font-mono text-[11px] text-bronze-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-serif text-xl text-ink-2 italic">{q}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MODES */}
        <section id="modes" className="max-w-7xl mx-auto px-6 md:px-10 py-24">
          <div className="max-w-3xl">
            <p className="eyebrow">Nine modes of inquiry</p>
            <h2 className="serif-display mt-4 text-4xl md:text-5xl">A laboratory, an archive, and an oracle — under one roof.</h2>
          </div>
          <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-ink/10 border border-ink/10">
            {MODES.map(({ icon: Icon, name, desc, ex }) => (
              <div key={name} className="bg-parchment p-7 flex flex-col">
                <Icon className="h-5 w-5 text-bronze-deep" strokeWidth={1.5} />
                <h3 className="font-serif text-2xl text-ink mt-4">{name}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed flex-1">{desc}</p>
                <p className="mt-5 pt-4 border-t border-ink/10 text-[13px] italic font-serif text-ink-2">e.g. {ex}</p>
              </div>
            ))}
          </div>
        </section>

        {/* METHOD */}
        <section id="method" className="bg-ink text-parchment py-24">
          <div className="max-w-7xl mx-auto px-6 md:px-10 grid md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <p className="eyebrow text-bronze">The method</p>
              <h2 className="serif-display mt-4 text-4xl md:text-5xl text-parchment">Reasoned, not guessed.</h2>
            </div>
            <div className="md:col-span-7 grid gap-8">
              {[
                { n: "01", t: "Anchored in evidence", b: "Every claim distinguishes established fact from scholarly interpretation from model projection. When historians disagree, the answer says so." },
                { n: "02", t: "Causal chain reasoning", b: "Alternate scenarios propagate through immediate, 5, 10, 25, 50, and 100-year horizons — with the key variables that would drive each outcome exposed." },
                { n: "03", t: "Confidence & dissent", b: "Every outcome carries a confidence band. Competing interpretations are surfaced side by side rather than smoothed away." },
                { n: "04", t: "Sources on demand", b: "Citations to books, papers, archives, and primary documents are available for every substantive claim. If a source cannot be given, that too is marked." },
              ].map((s) => (
                <div key={s.n} className="grid grid-cols-[auto_1fr] gap-6 border-b border-parchment/15 pb-8 last:border-none">
                  <span className="font-mono text-bronze text-sm">{s.n}</span>
                  <div>
                    <h3 className="font-serif text-2xl text-parchment">{s.t}</h3>
                    <p className="text-sm text-parchment/70 mt-2 leading-relaxed">{s.b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-6 md:px-10 py-28 text-center">
          <p className="eyebrow">Begin your inquiry</p>
          <h2 className="serif-display mt-4 text-5xl md:text-6xl">
            The past is not fixed<br/>
            <em className="text-bronze-deep">only what happened.</em>
          </h2>
          <p className="mt-6 text-lg text-ink-soft max-w-xl mx-auto">
            Create a free account. Run your first alternate-history simulation in under a minute.
          </p>
          <Link to={cta.to} className="mt-10 inline-flex items-center gap-2 bg-ink text-parchment px-8 py-4 rounded-sm hover:bg-ink-2 transition">
            {cta.label} <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <footer className="border-t border-ink/10 py-10">
          <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row justify-between gap-4 text-xs text-ink-muted">
            <div className="flex items-center gap-3"><BrandMark compact /> <span className="font-serif italic">HistoryVerse AI</span></div>
            <p>© {new Date().getFullYear()} · A laboratory for reasoned counterfactuals.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
