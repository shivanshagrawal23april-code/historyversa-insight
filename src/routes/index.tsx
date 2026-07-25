import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, ArrowUpRight, Compass, GitBranch, Landmark, MessageSquare, Scale, Users,
  Clock, Globe2, Telescope, BookOpen, Search, Network, FolderOpen, Sparkles,
  ShieldCheck, Layers, PenTool, Camera, FileText, Quote, Play,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/lib/auth";
import { Ambience } from "@/components/Ambience";
import { InteractiveGlobe } from "@/components/landing/InteractiveGlobe";
import { TimelineRibbon } from "@/components/landing/TimelineRibbon";
import { KnowledgeGraph } from "@/components/landing/KnowledgeGraph";
import { CompareStrip } from "@/components/landing/CompareStrip";
import { EvidenceCard } from "@/components/landing/EvidenceCard";

export const Route = createFileRoute("/")({ component: Landing });

// ─────────────────────────────────────────────────────────────────────
//                                DATA
// ─────────────────────────────────────────────────────────────────────

const MODULES = [
  { icon: Globe2,       roman: "I",    name: "Interactive Atlas",       desc: "A rotatable globe of empires, trade, migration, and languages — click any polity and its full timeline unfurls." },
  { icon: Clock,        roman: "II",   name: "Infinite Timeline",       desc: "Ten millennia at your fingertips. Drag, scroll, and zoom from the deep past to the near future." },
  { icon: Landmark,     roman: "III",  name: "Civilization Explorer",   desc: "Government, economy, military, faith, food, architecture — every civilization as a first-class object." },
  { icon: Network,      roman: "IV",   name: "Knowledge Graph",         desc: "People, events, places, and ideas connected through animated, evidence-linked relationships." },
  { icon: MessageSquare,roman: "V",    name: "AI Historian",            desc: "Not a chatbot. A research instrument that cites sources, marks confidence, and surfaces dissent." },
  { icon: Scale,        roman: "VI",   name: "Compare History",         desc: "Rome vs. Han. Napoleon vs. Alexander. Every metric, every side, evidence-graded." },
  { icon: GitBranch,    roman: "VII",  name: "Civilization Simulator",  desc: "What if Rome never fell? Counterfactuals reasoned through 5, 10, 25, 50, 100-year horizons." },
  { icon: Users,        roman: "VIII", name: "Figure Interviews",       desc: "Sit across from Ashoka, Curie, Ibn Khaldun — grounded personas, never invention." },
  { icon: FolderOpen,   roman: "IX",   name: "History Laboratory",      desc: "Bookmarks, projects, notes, source manager, citation generator, publish-ready reports." },
];

const AI_CAPABILITIES = [
  { icon: BookOpen,   t: "Historical Q&A",       b: "Structured answers with sources and confidence." },
  { icon: Clock,      t: "Timeline generation",   b: "Chronologies for any topic, region, or era." },
  { icon: FileText,   t: "Essay & briefs",        b: "Academic-quality writing with citations." },
  { icon: Quote,      t: "Primary source finder", b: "Papyri, chronicles, dispatches, edicts." },
  { icon: Camera,     t: "Image explanation",     b: "Read paintings, coins, maps, artefacts." },
  { icon: PenTool,    t: "Bias detection",        b: "Surfaces framing, omission, and slant." },
  { icon: Sparkles,   t: "Multi-perspective",     b: "Argue the same event from opposing schools." },
  { icon: Layers,     t: "Battle visualisation",  b: "Terrain, formation, chronology, outcome." },
];

const FEATURED_QUESTIONS = [
  { q: "What if the Library of Alexandria had survived?",         era: "1st c. BCE",  horizon: "500 years" },
  { q: "Why did the Meiji Restoration succeed where the Qing reforms failed?", era: "19th c.",     horizon: "50 years"  },
  { q: "How did the Silk Road actually work — day to day?",       era: "2nd c. BCE – 15th c.", horizon: "—"        },
  { q: "What if the Ottomans had taken Vienna in 1683?",          era: "17th c.",     horizon: "100 years" },
  { q: "Was the Bronze Age Collapse a system failure or a cascade?", era: "12th c. BCE", horizon: "—"      },
  { q: "Trace the ideas of the Enlightenment from Amsterdam to Philadelphia.", era: "17–18th c.", horizon: "—" },
];

const PRINCIPLES = [
  { n: "01", t: "Anchored in evidence",   b: "Every substantive claim is tagged Fact / Interpretation / Projection. Sources are one click away." },
  { n: "02", t: "Confidence made visible", b: "No smooth confident hallucination. Every model output carries a confidence band and the assumptions that fed it." },
  { n: "03", t: "Dissent preserved",      b: "Where scholars disagree, the answer says so — and surfaces both sides, not a false consensus." },
  { n: "04", t: "Causal chain reasoning", b: "Counterfactuals propagate through 5, 10, 25, 50, and 100-year horizons with key drivers exposed." },
];

// ─────────────────────────────────────────────────────────────────────
//                                PAGE
// ─────────────────────────────────────────────────────────────────────

function Landing() {
  const { session } = useAuth();
  const cta = session ? { to: "/home", label: "Open the Reading Room" } : { to: "/auth", label: "Begin" };
  const today = new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-obsidian-2 text-ivory relative overflow-x-hidden">
      <Ambience intensity="rich" variant="stellar" />

      <div className="relative z-10">
        {/* ═════ TOP PERIODICAL RULE ═════ */}
        <div className="border-b border-slate-panel/40">
          <div className="max-w-7xl mx-auto px-6 md:px-10 h-9 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.28em] text-gold-deep">
            <span>Vol. I · No. 001</span>
            <span className="hidden sm:inline text-ivory-soft/70">{today}</span>
            <span>Est. MMXXVI</span>
          </div>
        </div>

        {/* ═════ HEADER ═════ */}
        <header className="border-b border-slate-panel/40 backdrop-blur-md bg-obsidian-2/60 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
            <BrandMark />
            <nav className="hidden md:flex items-center gap-8 text-sm text-ivory-soft">
              <a href="#atlas"      className="hover:text-ivory transition">Atlas</a>
              <a href="#timeline"   className="hover:text-ivory transition">Timeline</a>
              <a href="#modules"    className="hover:text-ivory transition">Modules</a>
              <a href="#historian"  className="hover:text-ivory transition">AI Historian</a>
              <a href="#compare"    className="hover:text-ivory transition">Compare</a>
              <a href="#method"     className="hover:text-ivory transition">Method</a>
            </nav>
            <div className="flex items-center gap-3">
              <button className="hidden sm:inline-flex items-center gap-2 text-xs text-ivory-soft border border-slate-panel/60 rounded-sm px-3 py-2 hover:border-gold/60 hover:text-ivory transition">
                <Search className="h-3.5 w-3.5" /> Search history
                <kbd className="font-mono text-[10px] text-ivory-soft/60 ml-2 px-1.5 py-0.5 border border-slate-panel/80 rounded-sm">⌘K</kbd>
              </button>
              {session ? (
                <Link to="/home" className="text-sm rounded-sm bg-gold text-obsidian px-5 py-2.5 font-medium hover:bg-ivory transition">
                  Enter
                </Link>
              ) : (
                <>
                  <Link to="/auth" className="text-sm text-ivory-soft hover:text-ivory hidden sm:inline">Sign in</Link>
                  <Link to="/auth" className="text-sm rounded-sm bg-gold text-obsidian px-5 py-2.5 font-medium hover:bg-ivory transition">
                    Begin
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* ══════════════════════════════════════════════════════════
                              HERO
           ══════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 md:px-10 pt-20 md:pt-28 pb-24 relative">
            <div className="grid lg:grid-cols-12 gap-12 items-center">

              {/* Left — headline */}
              <div className="lg:col-span-7 relative z-10">
                <p className="eyebrow">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold mr-2 pulse-slow" />
                  A historical intelligence platform · MMXXVI
                </p>

                <h1 className="serif-display mt-6 text-[52px] sm:text-[72px] md:text-[104px] leading-[0.92] tracking-tight text-ivory drift-in">
                  History is no longer<br />
                  something you <em className="shimmer-gold">read</em>.
                </h1>
                <p className="mt-6 font-serif italic text-2xl md:text-3xl text-ivory-soft/90 leading-snug drift-in" style={{ animationDelay: "180ms" }}>
                  It is something you experience.
                </p>

                <p className="mt-8 text-[17px] md:text-lg text-ivory-soft max-w-2xl leading-relaxed drift-in" style={{ animationDelay: "320ms" }}>
                  Explore civilizations, wars, leaders, inventions, cultures, religions,
                  and discoveries — through AI reasoning, interactive maps, cinematic
                  timelines, and evidence-graded research. Not a chatbot. A digital
                  museum you can inhabit.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-4 drift-in" style={{ animationDelay: "460ms" }}>
                  <Link to={cta.to} className="group inline-flex items-center gap-3 bg-gold text-obsidian px-7 py-4 text-sm font-medium hover:bg-ivory transition rounded-sm">
                    <Compass className="h-4 w-4" /> Explore History
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition" />
                  </Link>
                  <Link to={session ? "/explore" : "/auth"} className="inline-flex items-center gap-2 text-sm text-ivory border border-slate-panel/80 hover:border-gold/60 px-6 py-4 rounded-sm transition">
                    <BookOpen className="h-4 w-4" /> Start Research
                  </Link>
                  <button className="inline-flex items-center gap-2 text-sm text-ivory-soft hover:text-ivory border-b border-slate-panel/40 hover:border-gold pb-1 transition">
                    <Play className="h-3 w-3 fill-current" /> Watch demo
                  </button>
                </div>

                {/* Trust chips */}
                <div className="mt-12 flex flex-wrap items-center gap-4 text-[11px] font-mono uppercase tracking-[0.22em] text-ivory-soft/70">
                  <span className="inline-flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-verdigris" /> Sources on demand</span>
                  <span className="text-slate-panel">·</span>
                  <span className="inline-flex items-center gap-2"><Layers className="h-3.5 w-3.5 text-gold" /> Confidence graded</span>
                  <span className="text-slate-panel">·</span>
                  <span className="inline-flex items-center gap-2"><Scale className="h-3.5 w-3.5 text-azure" /> Dissent preserved</span>
                </div>
              </div>

              {/* Right — floating artefact + globe teaser */}
              <div className="lg:col-span-5 relative">
                <div className="absolute -top-16 -right-8 h-96 w-96 rounded-full pointer-events-none"
                  style={{ background: "radial-gradient(circle, rgba(212, 178, 106, 0.16) 0%, transparent 65%)" }}
                />
                <div className="relative museum-card-elevated p-4">
                  <InteractiveGlobe />
                </div>

                {/* Floating artefacts around globe */}
                <FloatingArtefact
                  className="absolute -top-6 -left-8 hidden md:flex"
                  label="Coin · Han"
                  detail="Wu-Zhu · 118 BCE"
                />
                <FloatingArtefact
                  className="absolute -bottom-8 -right-4 hidden md:flex"
                  label="Fragment · Ugarit"
                  detail="RS 18.147"
                  tone="crimson"
                />
                <FloatingArtefact
                  className="absolute top-1/2 -left-14 hidden lg:flex"
                  label="Astrolabe"
                  detail="al-Andalus, 11th c."
                  tone="azure"
                />
              </div>
            </div>

            {/* Scroll cue */}
            <div className="mt-24 flex items-center justify-center">
              <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.28em] text-ivory-soft/50">
                <span className="h-px w-16 bg-slate-panel/60" />
                Scroll to enter the archive
                <span className="h-px w-16 bg-slate-panel/60" />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                              ATLAS SECTION
           ══════════════════════════════════════════════════════════ */}
        <section id="atlas" className="border-y border-slate-panel/40 bg-obsidian data-grid relative">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-4">
                <p className="eyebrow">Chapter I · The Interactive Atlas</p>
                <h2 className="serif-display mt-4 text-4xl md:text-5xl leading-[1.02]">
                  Every civilization,<br />
                  <em className="text-gold">on a single globe.</em>
                </h2>
                <p className="mt-6 text-ivory-soft leading-relaxed font-serif text-[17px]">
                  Rotate the Earth. Click any empire, kingdom, or people to unfurl
                  their arc through time — political boundaries, trade routes,
                  migrations, populations, and the events that reshaped them.
                </p>

                <div className="mt-8 space-y-3">
                  {[
                    { k: "Political borders",     v: "By century, back to 3000 BCE" },
                    { k: "Trade & migration",     v: "Silk, spice, salt, and people" },
                    { k: "Empires & polities",    v: "600+ tracked, cross-referenced" },
                    { k: "Battles & sieges",      v: "10,000+ with terrain and timeline" },
                  ].map((row) => (
                    <div key={row.k} className="flex items-baseline justify-between border-b border-slate-panel/50 pb-2">
                      <span className="text-[13px] text-ivory-soft font-mono uppercase tracking-widest">{row.k}</span>
                      <span className="text-sm text-ivory font-serif italic text-right">{row.v}</span>
                    </div>
                  ))}
                </div>

                <Link to={session ? "/atlas" : "/auth"} className="mt-10 inline-flex items-center gap-2 text-sm text-gold hover:text-ivory group">
                  Open the Atlas <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>
              </div>

              <div className="lg:col-span-8">
                <div className="museum-card-elevated p-4 md:p-6">
                  <InteractiveGlobe />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                              TIMELINE SECTION
           ══════════════════════════════════════════════════════════ */}
        <section id="timeline" className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="grid lg:grid-cols-12 gap-12 items-end mb-12">
            <div className="lg:col-span-7">
              <p className="eyebrow">Chapter II · The Infinite Timeline</p>
              <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
                Ten millennia,<br />
                <em className="text-gold">at your fingertips.</em>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-ivory-soft font-serif text-[17px] leading-relaxed">
                Ancient · Classical · Medieval · Industrial · Modern.
                Zoom from the millennium to the minute. Filter by region, theme,
                or historiographical school. Search anything, anywhere, in any era.
              </p>
            </div>
          </div>

          <TimelineRibbon />

          <div className="mt-8 grid md:grid-cols-4 gap-4">
            {[
              { l: "Ancient",     r: "3000 BCE – 500 BCE" },
              { l: "Classical",   r: "500 BCE – 500 CE" },
              { l: "Middle Ages", r: "500 – 1500" },
              { l: "Modern",      r: "1500 – present" },
            ].map((e) => (
              <div key={e.l} className="museum-card px-4 py-3 flex items-baseline justify-between">
                <span className="font-serif text-lg text-ivory">{e.l}</span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-ivory-soft/70">{e.r}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            AI HISTORIAN
           ══════════════════════════════════════════════════════════ */}
        <section id="historian" className="border-y border-slate-panel/40 bg-obsidian relative overflow-hidden">
          <div className="absolute inset-0 spotlight pointer-events-none" />
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32 relative">
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="eyebrow">Chapter III · The AI Historian</p>
                <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
                  Not a chatbot.<br />
                  <em className="text-gold">A research instrument.</em>
                </h2>
                <p className="mt-6 text-ivory-soft leading-relaxed font-serif text-[17px] max-w-md">
                  Every response arrives structured: claims labelled by kind, sources
                  cited on demand, confidence bands visible, and dissenting
                  interpretations surfaced side by side.
                </p>

                <div className="mt-8 space-y-3">
                  {[
                    { k: "fact",           l: "Established, documented, evidence-supported" },
                    { k: "interpretation", l: "Scholarly reading — with confidence and dissent" },
                    { k: "projection",     l: "Model reasoning beyond the record, marked clearly" },
                  ].map((row) => (
                    <div key={row.k} className="flex items-baseline gap-3">
                      <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 border rounded-[2px] whitespace-nowrap ${
                        row.k === "fact"           ? "text-verdigris border-[#6B9E9A]/50" :
                        row.k === "interpretation" ? "text-gold      border-[#D4B26A]/50" :
                                                    "text-azure     border-[#7CA7D9]/50"
                      }`}>{row.k}</span>
                      <span className="text-[14px] text-ivory-soft font-serif italic">{row.l}</span>
                    </div>
                  ))}
                </div>

                <Link to={session ? "/explore" : "/auth"} className="mt-10 inline-flex items-center gap-2 text-sm text-gold hover:text-ivory group">
                  Open the Historian <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <EvidenceCard />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            KNOWLEDGE GRAPH
           ══════════════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="grid lg:grid-cols-12 gap-12 items-start mb-10">
            <div className="lg:col-span-5">
              <p className="eyebrow">Chapter IV · The Knowledge Graph</p>
              <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
                Everything, connected<br />
                <em className="text-gold">to everything else.</em>
              </h2>
              <p className="mt-6 text-ivory-soft font-serif text-[17px] leading-relaxed max-w-md">
                People, events, places, ideas, wars, religions — every entity
                a first-class node, every relationship animated and evidence-linked.
                Follow a thread across three millennia.
              </p>
            </div>
            <div className="lg:col-span-7">
              <KnowledgeGraph />
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            COMPARE
           ══════════════════════════════════════════════════════════ */}
        <section id="compare" className="border-y border-slate-panel/40 bg-obsidian">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
            <div className="max-w-2xl mb-12">
              <p className="eyebrow">Chapter V · Compare History</p>
              <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
                Side by side.<br />
                <em className="text-gold">Evidence to evidence.</em>
              </h2>
            </div>
            <CompareStrip />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            MODULES GRID
           ══════════════════════════════════════════════════════════ */}
        <section id="modules" className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="max-w-3xl mb-14">
            <p className="eyebrow">Chapter VI · The Instruments</p>
            <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
              A laboratory, an archive,<br />
              <em className="text-gold">and an oracle.</em>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-panel/40 border border-slate-panel/40 rounded-sm overflow-hidden">
            {MODULES.map(({ icon: Icon, name, desc, roman }) => (
              <div key={name} className="bg-obsidian-2 p-8 flex flex-col relative group hover:bg-graphite transition-colors">
                <span className="absolute top-4 right-5 font-mono text-[10px] uppercase tracking-widest text-gold-deep opacity-60">
                  № {roman}
                </span>
                <div className="h-10 w-10 rounded-sm border border-slate-panel/70 grid place-items-center group-hover:border-gold/60 transition-colors">
                  <Icon className="h-5 w-5 text-gold" strokeWidth={1.4} />
                </div>
                <h3 className="font-serif text-2xl text-ivory mt-6 leading-tight">{name}</h3>
                <div className="rule-ornament text-gold/30 w-10 my-4" />
                <p className="text-[14px] text-ivory-soft leading-relaxed font-serif flex-1">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            AI CAPABILITIES
           ══════════════════════════════════════════════════════════ */}
        <section className="border-y border-slate-panel/40 bg-obsidian relative">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
            <div className="grid lg:grid-cols-12 gap-8 items-end mb-14">
              <div className="lg:col-span-7">
                <p className="eyebrow">Chapter VII · What the AI can do for you</p>
                <h2 className="serif-display mt-4 text-4xl md:text-5xl leading-[1.02]">
                  Thirteen instruments,<br /><em className="text-gold">one intelligence.</em>
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-ivory-soft font-serif italic">
                  Every capability shares the same discipline: cite the source,
                  mark the confidence, admit the dissent, distinguish the projection.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-panel/30 border border-slate-panel/40 rounded-sm overflow-hidden">
              {AI_CAPABILITIES.map(({ icon: Icon, t, b }) => (
                <div key={t} className="bg-obsidian-2 p-6 group hover:bg-graphite transition-colors">
                  <Icon className="h-5 w-5 text-gold mb-4" strokeWidth={1.4} />
                  <h3 className="font-serif text-lg text-ivory">{t}</h3>
                  <p className="text-[12px] text-ivory-soft/80 mt-2 font-serif leading-relaxed">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            FEATURED QUESTIONS
           ══════════════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="grid lg:grid-cols-12 gap-12 mb-12 items-baseline">
            <div className="lg:col-span-5">
              <p className="eyebrow">Chapter VIII · From the day's post</p>
              <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
                Questions the room<br />
                <em className="text-gold">has been asked.</em>
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-ivory-soft font-serif text-[17px]">
                Every one of these received a full sourced brief — with cited primary
                material, competing interpretations, and confidence bands.
              </p>
            </div>
          </div>

          <ul className="border-t border-slate-panel/40">
            {FEATURED_QUESTIONS.map((q, i) => (
              <li key={i} className="grid grid-cols-[48px_1fr_auto_auto] items-baseline gap-6 py-6 border-b border-slate-panel/40 group hover:bg-graphite/40 transition-colors px-2">
                <span className="font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-serif text-xl md:text-2xl italic text-ivory-soft group-hover:text-ivory transition">
                  {q.q}
                </span>
                <span className="hidden md:inline text-[10px] font-mono uppercase tracking-widest text-ivory-soft/60">
                  {q.era}
                </span>
                <ArrowUpRight className="h-4 w-4 text-ivory-soft/40 group-hover:text-gold transition" />
              </li>
            ))}
          </ul>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            METHOD (dark chapter)
           ══════════════════════════════════════════════════════════ */}
        <section id="method" className="bg-obsidian text-ivory py-24 md:py-32 relative overflow-hidden border-y border-slate-panel/40">
          <div className="absolute -bottom-40 -right-40 opacity-40 pointer-events-none">
            <svg width="640" height="640" viewBox="0 0 200 200" className="text-gold/20 compass-rotate" aria-hidden>
              <circle cx="100" cy="100" r="98" stroke="currentColor" strokeWidth="0.6" fill="none" />
              <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="0.4" fill="none" />
              {Array.from({ length: 32 }).map((_, i) => {
                const a = (i / 32) * Math.PI * 2;
                const x1 = 100 + Math.cos(a) * 72;
                const y1 = 100 + Math.sin(a) * 72;
                const x2 = 100 + Math.cos(a) * (i % 4 === 0 ? 96 : 88);
                const y2 = 100 + Math.sin(a) * (i % 4 === 0 ? 96 : 88);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 4 === 0 ? 0.6 : 0.3} />;
              })}
            </svg>
          </div>

          <div className="max-w-7xl mx-auto px-6 md:px-10 grid lg:grid-cols-12 gap-16 relative">
            <div className="lg:col-span-5">
              <p className="eyebrow">Chapter IX · The Method</p>
              <h2 className="serif-display mt-4 text-4xl md:text-6xl leading-[1.02]">
                Reasoned,<br /><em className="text-gold">not guessed.</em>
              </h2>
              <div className="mt-8 h-px bg-gradient-to-r from-gold via-gold/50 to-transparent w-40" />
              <p className="mt-8 font-serif italic text-lg text-ivory-soft max-w-md leading-relaxed">
                The room follows a discipline. Four principles that hold from the
                first question to the final citation.
              </p>
            </div>

            <div className="lg:col-span-7 grid gap-10">
              {PRINCIPLES.map((s) => (
                <div key={s.n} className="grid grid-cols-[auto_1fr] gap-8 border-b border-slate-panel/40 pb-10 last:border-none">
                  <span className="font-mono text-gold text-sm tracking-widest">{s.n}</span>
                  <div>
                    <h3 className="font-serif text-3xl text-ivory">{s.t}</h3>
                    <p className="text-[15px] text-ivory-soft mt-3 leading-relaxed font-serif">{s.b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
                            FINAL CTA
           ══════════════════════════════════════════════════════════ */}
        <section className="max-w-4xl mx-auto px-6 md:px-10 py-32 text-center relative">
          <div className="absolute inset-x-0 top-8 flex justify-center pointer-events-none opacity-40">
            <svg width="320" height="320" viewBox="0 0 200 200" className="text-gold/20 compass-rotate" aria-hidden>
              <circle cx="100" cy="100" r="98" stroke="currentColor" strokeWidth="0.6" fill="none" />
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return <line key={i} x1={100 + Math.cos(a) * 84} y1={100 + Math.sin(a) * 84} x2={100 + Math.cos(a) * 96} y2={100 + Math.sin(a) * 96} stroke="currentColor" strokeWidth={i % 4 === 0 ? 0.7 : 0.35} />;
              })}
            </svg>
          </div>
          <div className="relative">
            <p className="eyebrow">Chapter X · Enter</p>
            <h2 className="serif-display mt-6 text-5xl md:text-7xl leading-[1]">
              The past is not fixed<br />
              <em className="text-gold">— only what happened.</em>
            </h2>
            <div className="mt-10 mx-auto max-w-sm">
              <div className="rule-ornament text-gold/40" />
            </div>
            <p className="mt-8 text-lg text-ivory-soft max-w-xl mx-auto font-serif">
              Create a free account. Run your first alternate-history simulation in
              under a minute. Or sign in and continue where you left off.
            </p>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <Link to={cta.to} className="group inline-flex items-center gap-3 bg-gold text-obsidian px-10 py-5 hover:bg-ivory transition rounded-sm">
                {cta.label} <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition" />
              </Link>
              <button className="inline-flex items-center gap-2 text-sm text-ivory-soft hover:text-ivory border-b border-slate-panel/50 hover:border-gold pb-1 transition">
                <Play className="h-3 w-3 fill-current" /> Watch the 90-second tour
              </button>
            </div>

            <div className="mt-16 flex items-center justify-center gap-6 text-[10px] font-mono uppercase tracking-[0.22em] text-ivory-soft/60">
              <span>Google</span><span className="text-slate-panel">·</span>
              <span>Apple</span><span className="text-slate-panel">·</span>
              <span>GitHub</span><span className="text-slate-panel">·</span>
              <span>Microsoft</span><span className="text-slate-panel">·</span>
              <span>Magic link</span><span className="text-slate-panel">·</span>
              <span>Guest mode</span>
            </div>
          </div>
        </section>

        {/* ═════ COLOPHON ═════ */}
        <footer className="border-t border-slate-panel/40 bg-obsidian">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 grid md:grid-cols-4 gap-8 text-sm">
            <div className="md:col-span-2">
              <BrandMark />
              <p className="mt-4 text-ivory-soft/70 font-serif italic text-[13px] max-w-sm">
                HistoryVerse — a digital museum, a research laboratory, and a
                counterfactual oracle for humanity's collective past.
              </p>
            </div>
            <div>
              <p className="eyebrow text-[9px]">Explore</p>
              <ul className="mt-4 space-y-2 text-ivory-soft text-[13px]">
                <li><a className="hover:text-ivory" href="#atlas">Atlas</a></li>
                <li><a className="hover:text-ivory" href="#timeline">Timeline</a></li>
                <li><a className="hover:text-ivory" href="#historian">AI Historian</a></li>
                <li><a className="hover:text-ivory" href="#compare">Compare</a></li>
              </ul>
            </div>
            <div>
              <p className="eyebrow text-[9px]">The room</p>
              <ul className="mt-4 space-y-2 text-ivory-soft text-[13px]">
                <li><Link className="hover:text-ivory" to="/auth">Sign in</Link></li>
                <li><Link className="hover:text-ivory" to="/auth">Create account</Link></li>
                <li><a className="hover:text-ivory" href="#method">Our method</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-panel/40">
            <div className="max-w-7xl mx-auto px-6 md:px-10 h-14 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-ivory-soft/60">
              <span>© {new Date().getFullYear()} HistoryVerse · Historical Intelligence</span>
              <span>Set in Cormorant Garamond & Inter</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
//                           SMALL COMPONENTS
// ─────────────────────────────────────────────────────────────────────

function FloatingArtefact({
  label, detail, tone = "gold", className = "",
}: { label: string; detail: string; tone?: "gold" | "crimson" | "azure"; className?: string }) {
  const color =
    tone === "crimson" ? "border-crimson/50 text-crimson" :
    tone === "azure"   ? "border-[#7CA7D9]/40 text-azure" :
                         "border-gold/40 text-gold";
  return (
    <div className={`museum-card px-3 py-2 backdrop-blur-sm items-center gap-3 ${className}`}>
      <span className={`h-8 w-8 rounded-full border ${color} grid place-items-center`}>
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
      </span>
      <div className="leading-tight">
        <div className="text-[11px] font-mono uppercase tracking-widest text-ivory">{label}</div>
        <div className="text-[10px] text-ivory-soft/70 font-serif italic">{detail}</div>
      </div>
    </div>
  );
}
