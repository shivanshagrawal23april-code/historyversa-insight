import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, GitBranch, Landmark, MessageSquare, Scale, Users, Clock, Globe2, Telescope } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/lib/auth";
import { Ambience } from "@/components/Ambience";
import { EngravedRule, Folio, ArchivalStamp, CompassRose, WaxSeal } from "@/components/Ornaments";

export const Route = createFileRoute("/")({ component: Landing });

const MODES = [
  { icon: GitBranch,   name: "Alternate History",   desc: "Counterfactuals across 5 · 10 · 25 · 50 · 100 year horizons — with cause and consequence made visible." },
  { icon: BookOpen,    name: "Historical Explorer", desc: "Ask anything of history and receive sourced, structured, evidence-graded answers." },
  { icon: MessageSquare,name: "Figure Interviews",  desc: "Sit across the table from Napoleon, Ashoka, Curie, or Ibn Khaldun — grounded personas, no fabrication." },
  { icon: Landmark,    name: "Civilization Builder",desc: "Assemble a people from geography, economy, faith, and technology — then trace their arc." },
  { icon: Globe2,      name: "Nation Simulator",    desc: "Model the modern state under altered constitutions, borders, or doctrines." },
  { icon: Scale,       name: "Historiographical Debate", desc: "Stage rigorous multi-position arguments between the great schools of history." },
  { icon: Clock,       name: "Timeline Explorer",   desc: "Trace any era, region, or theme through a navigable chronology of the world." },
  { icon: Telescope,   name: "Future Projection",   desc: "Project 25–100 years forward on the foundation of historical priors." },
  { icon: Users,       name: "The Research Desk",   desc: "Bookmarks, projects, notes, and share-ready reports — every inquiry gathered and cited." },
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
  const cta = session ? { to: "/home", label: "Enter the reading room" } : { to: "/auth", label: "Enter the reading room" };
  const today = new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <Ambience intensity="rich" />
      <div className="relative z-10">
        {/* Periodical rule */}
        <div className="border-b border-ink/15">
          <div className="max-w-7xl mx-auto px-6 md:px-10 h-9 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.28em] text-bronze-deep">
            <span>Vol. I · No. 001</span>
            <span className="hidden sm:inline text-ink-muted">{today}</span>
            <span>Est. MMXXVI</span>
          </div>
        </div>
        {/* Header */}
        <header className="border-b border-ink/10">
          <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
            <BrandMark />
            <nav className="hidden md:flex items-center gap-10 text-sm text-ink-soft font-serif italic">
              <a href="#modes" className="hover:text-ink border-b border-transparent hover:border-bronze pb-0.5">Modes</a>
              <a href="#method" className="hover:text-ink border-b border-transparent hover:border-bronze pb-0.5">Method</a>
              <a href="#questions" className="hover:text-ink border-b border-transparent hover:border-bronze pb-0.5">Questions</a>
            </nav>
            <div className="flex items-center gap-3">
              {session ? (
                <Link to="/home" className="text-sm rounded-sm bg-ink text-parchment px-5 py-2.5 hover:bg-ink-2">Open the room</Link>
              ) : (
                <>
                  <Link to="/auth" className="text-sm text-ink-soft hover:text-ink hidden sm:inline">Sign in</Link>
                  <Link to="/auth" className="text-sm rounded-sm bg-ink text-parchment px-5 py-2.5 hover:bg-ink-2">Begin</Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* ═════════ HERO — asymmetric editorial spread ═════════ */}
        <section className="relative overflow-hidden">
          <div className="absolute -top-32 -right-40 text-ink/8 pointer-events-none">
            <CompassRose size={720} />
          </div>
          <div className="max-w-7xl mx-auto px-6 md:px-10 pt-20 md:pt-32 pb-24 relative">
            <div className="grid md:grid-cols-12 gap-10 items-end">
              <div className="md:col-span-8">
                <Folio n="I" section="A prospectus for the historically curious" />
                <h1 className="serif-display mt-6 text-[64px] md:text-[128px] leading-[0.9] tracking-tight letterpress">
                  What if history<br />
                  <em className="text-bronze-deep">had gone otherwise?</em>
                </h1>
                <EngravedRule className="mt-10 max-w-md text-ink/40" />
                <p className="mt-8 text-lg md:text-xl text-ink-soft max-w-2xl leading-relaxed font-serif">
                  HistoryVerse is a research-grade reading room for exploring, analyzing, and simulating history.
                  Ask what actually happened. Simulate what might have. Every answer is grounded in evidence, reasoned across horizons, marked with confidence.
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-5">
                  <Link to={cta.to} className="inline-flex items-center gap-3 bg-ink text-parchment px-8 py-4 text-sm font-medium hover:bg-ink-2 transition">
                    {cta.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/auth" className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink border-b border-ink/25 pb-0.5">
                    <Compass className="h-4 w-4" /> No account? Take the tour
                  </Link>
                </div>
                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <ArchivalStamp rotate={-4}>Sources on demand</ArchivalStamp>
                  <ArchivalStamp rotate={3} tone="crimson">Dissent noted</ArchivalStamp>
                  <ArchivalStamp rotate={-1} tone="ink">Confidence graded</ArchivalStamp>
                </div>
              </div>
              <aside className="md:col-span-4 md:pl-10 md:border-l border-ink/20 relative">
                <div className="absolute -top-2 -right-2"><WaxSeal /></div>
                <p className="eyebrow">A note on method</p>
                <p className="mt-6 font-serif italic text-2xl text-ink-2 leading-snug drop-cap">
                  Where evidence exists we cite it. Where scholars disagree we say so. Where we project, we mark the confidence and the assumptions.
                </p>
                <EngravedRule className="my-8 text-ink/30" />
                <ul className="text-sm text-ink-muted space-y-3 font-serif">
                  <li className="flex items-baseline gap-3"><span className="font-mono text-[10px] text-bronze-deep">·</span> Sources & citations on every substantive claim</li>
                  <li className="flex items-baseline gap-3"><span className="font-mono text-[10px] text-bronze-deep">·</span> Fact / interpretation / projection labels</li>
                  <li className="flex items-baseline gap-3"><span className="font-mono text-[10px] text-bronze-deep">·</span> Confidence bands and dissent notes</li>
                  <li className="flex items-baseline gap-3"><span className="font-mono text-[10px] text-bronze-deep">·</span> 5 · 10 · 25 · 50 · 100 year causal horizons</li>
                </ul>
              </aside>
            </div>
          </div>
        </section>

        {/* ═════════ QUESTIONS — ledger ═════════ */}
        <section id="questions" className="border-y border-ink/15 bg-parchment-2/50 relative">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-20">
            <div className="grid md:grid-cols-12 gap-10 items-baseline">
              <div className="md:col-span-4">
                <Folio n="II" section="From the day's post" />
                <h2 className="serif-display mt-4 text-4xl md:text-5xl leading-[1.02]">Questions the laboratory has been asked.</h2>
                <p className="mt-6 font-serif italic text-ink-muted">Every entry received a scenario report, with sources and dissent.</p>
              </div>
              <ul className="md:col-span-8">
                {QUESTIONS.map((q, i) => (
                  <li key={i} className="grid grid-cols-[36px_1fr_auto] items-baseline gap-4 py-4 border-b border-ink/10 last:border-none group">
                    <span className="font-mono text-[11px] text-bronze-deep">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-serif text-xl md:text-2xl italic text-ink-2 group-hover:text-ink transition">{q}</span>
                    <ArrowRight className="h-4 w-4 text-ink/25 group-hover:text-bronze-deep transition" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ═════════ MODES — museum gallery grid ═════════ */}
        <section id="modes" className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="max-w-3xl">
            <Folio n="III" section="Instruments of the room" />
            <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">A laboratory, an archive, and an oracle — under one roof.</h2>
          </div>
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-ink/15 border border-ink/15">
            {MODES.map(({ icon: Icon, name, desc }, i) => (
              <div key={name} className="bg-parchment p-8 flex flex-col relative group hover:bg-parchment-2/60 transition">
                <span className="absolute top-4 right-5 font-mono text-[10px] uppercase tracking-widest text-bronze-deep opacity-60">
                  № {String(i + 1).padStart(2, "0")}
                </span>
                <Icon className="h-6 w-6 text-bronze-deep" strokeWidth={1.3} />
                <h3 className="font-serif text-3xl text-ink mt-6 leading-tight">{name}</h3>
                <div className="rule-ornament text-ink/25 w-10 my-4" />
                <p className="text-[15px] text-ink-muted leading-relaxed font-serif flex-1">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ═════════ METHOD — dark chapter ═════════ */}
        <section id="method" className="bg-ink text-parchment py-24 md:py-32 relative overflow-hidden">
          <div className="absolute -bottom-32 -left-32 text-bronze/15 pointer-events-none">
            <CompassRose size={520} />
          </div>
          <div className="max-w-7xl mx-auto px-6 md:px-10 grid md:grid-cols-12 gap-16 relative">
            <div className="md:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-bronze">Chapter IV · The method</p>
              <h2 className="serif-display mt-6 text-4xl md:text-6xl text-parchment leading-[1.02]">
                Reasoned,<br /><em className="text-bronze">not guessed.</em>
              </h2>
              <div className="mt-8 h-px bg-gradient-to-r from-bronze via-bronze/50 to-transparent w-40" />
              <p className="mt-8 font-serif italic text-lg text-parchment/70 max-w-md leading-relaxed">
                The room follows a discipline. Four principles that hold from the first question to the final citation.
              </p>
            </div>
            <div className="md:col-span-7 grid gap-10">
              {[
                { n: "01", t: "Anchored in evidence", b: "Every claim distinguishes established fact from scholarly interpretation from model projection. When historians disagree, the answer says so." },
                { n: "02", t: "Causal chain reasoning", b: "Alternate scenarios propagate through 5, 10, 25, 50, and 100-year horizons — with the key variables that would drive each outcome exposed." },
                { n: "03", t: "Confidence & dissent", b: "Every outcome carries a confidence band. Competing interpretations are surfaced side by side rather than smoothed away." },
                { n: "04", t: "Sources on demand", b: "Citations to books, papers, archives, and primary documents are available for every substantive claim. If a source cannot be given, that too is marked." },
              ].map((s) => (
                <div key={s.n} className="grid grid-cols-[auto_1fr] gap-8 border-b border-parchment/15 pb-10 last:border-none">
                  <span className="font-mono text-bronze text-sm tracking-widest">{s.n}</span>
                  <div>
                    <h3 className="font-serif text-3xl text-parchment">{s.t}</h3>
                    <p className="text-[15px] text-parchment/70 mt-3 leading-relaxed font-serif">{s.b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════ CTA ═════════ */}
        <section className="max-w-4xl mx-auto px-6 md:px-10 py-32 text-center relative">
          <div className="absolute inset-x-0 top-10 flex justify-center pointer-events-none opacity-30">
            <CompassRose size={340} className="text-bronze" />
          </div>
          <div className="relative">
            <Folio n="V" section="Begin your inquiry" />
            <h2 className="serif-display mt-6 text-5xl md:text-7xl leading-[1]">
              The past is not fixed<br />
              <em className="text-bronze-deep">— only what happened.</em>
            </h2>
            <EngravedRule className="mt-10 max-w-sm mx-auto text-ink/30" />
            <p className="mt-8 text-lg text-ink-soft max-w-xl mx-auto font-serif">
              Create a free account. Run your first alternate-history simulation in under a minute.
            </p>
            <Link to={cta.to} className="mt-12 inline-flex items-center gap-3 bg-ink text-parchment px-10 py-5 hover:bg-ink-2 transition">
              {cta.label} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Colophon */}
        <footer className="border-t border-ink/15">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row justify-between gap-4 text-xs text-ink-muted">
            <div className="flex items-center gap-4"><BrandMark compact /> <span className="font-serif italic">HistoryVerse — a laboratory for reasoned counterfactuals.</span></div>
            <p className="font-mono uppercase tracking-widest text-[10px]">© {new Date().getFullYear()} · Set in Cormorant & Inter</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
