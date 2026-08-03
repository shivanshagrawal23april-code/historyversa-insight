import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/lib/auth";
import { CompassRose } from "@/components/Ornaments";
import { FIGURES, CIVILIZATIONS, ERAS } from "@/data/museum";
import heroHall from "@/assets/hero-hall.jpg";
import atlasPreview from "@/assets/atlas-preview.jpg";
import laboratory from "@/assets/laboratory.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HistoryVerse AI — Historical Intelligence & Alternate History" },
      {
        name: "description",
        content:
          "A cinematic research instrument for history: sourced answers, interviews with historical figures, world atlases, timelines, and reasoned alternate-history simulations.",
      },
      { property: "og:title", content: "HistoryVerse AI — Historical Intelligence" },
      {
        property: "og:description",
        content: "Explore what happened — and simulate what might have. Evidence-graded, citation-backed historical intelligence.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const HALLS = [
  { n: "I", name: "Alternate History Simulator", to: "/simulate", desc: "Set a point of divergence and propagate consequences across 5, 10, 25, 50 and 100-year horizons — each with confidence bands." },
  { n: "II", name: "The Archive", to: "/explore", desc: "Ask anything of the historical record and receive a structured, sourced answer that separates fact from interpretation." },
  { n: "III", name: "Portrait Gallery", to: "/figures", desc: "Interview historical figures who answer from their documented character, correspondence, and constraints." },
  { n: "IV", name: "Atlas & Knowledge Graph", to: "/atlas", desc: "Empires, routes, and people on one interactive surface — geography joined to a graph of causal relations." },
  { n: "V", name: "The Timeline Wall", to: "/timeline", desc: "From deep prehistory to the present, navigable era by era, decade by decade." },
  { n: "VI", name: "Civilization Halls", to: "/civilizations", desc: "The great civilizations examined as systems: surplus, legitimacy, technology, and failure modes." },
  { n: "VII", name: "The Debate Chamber", to: "/debate", desc: "Stage rigorous arguments between historiographical schools, positions held side by side." },
  { n: "VIII", name: "Future Projection", to: "/future", desc: "Extend historical structure forward — demography, resources, institutions — 25 to 100 years out." },
];

function Landing() {
  const { session } = useAuth();
  const enter = session ? "/home" : "/auth";

  return (
    <div className="min-h-screen bg-obsidian text-stone">
      {/* ══════════ MASTHEAD ══════════ */}
      <header className="fixed top-0 inset-x-0 z-40 bg-obsidian/80 backdrop-blur-md border-b border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 h-16 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 md:flex md:justify-between">
          <div className="min-w-0 flex items-center gap-3 [&_.text-ink]:text-parchment [&_.eyebrow]:text-gold">
            <BrandMark />
          </div>
          <div className="flex items-center gap-6 shrink-0">
            <nav className="hidden lg:flex items-center gap-8 text-[13px] text-stone">
              <a href="#halls" className="hover:text-parchment transition">Halls</a>
              <a href="#gallery" className="hover:text-parchment transition">Gallery</a>
              <a href="#method" className="hover:text-parchment transition">Method</a>
            </nav>
            <Link
              to={enter}
              className="text-[11px] uppercase tracking-[0.2em] border border-gold text-gold-soft px-5 py-2.5 hover:bg-gold hover:text-obsidian transition"
            >
              {session ? "Enter" : "Request access"}
            </Link>
          </div>
        </div>
      </header>

      {/* ══════════ HERO — the marble hall ══════════ */}
      <section className="relative min-h-[100svh] flex items-end overflow-hidden vignette">
        <img
          src={heroHall}
          alt="Sunlight falling through the colonnade of an ancient marble hall"
          width={1920}
          height={1088}
          className="absolute inset-0 h-full w-full object-cover kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/70" />
        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-10 pb-20 md:pb-28 pt-32">
          <div className="grid lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 rise-in">
              <p className="museum-label">Gallery 01 · Permanent collection</p>
              <h1 className="serif-display mt-6 text-[13vw] leading-[0.86] md:text-[104px] text-parchment gilt-press">
                The past,
                <br />
                <em className="text-gold-soft">re-examined</em> — and
                <br />
                re-run.
              </h1>
              <div className="mt-9 h-px w-40 bg-gradient-to-r from-gold via-gold/40 to-transparent" />
              <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-stone">
                HistoryVerse AI is a research instrument for historical intelligence. Interrogate the record with citations,
                sit across from the people who made it, and simulate the histories that almost happened — reasoned across
                a century of consequence.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-5">
                <Link
                  to={enter}
                  className="group inline-flex items-center gap-3 bg-parchment text-obsidian px-8 py-4 text-[12px] uppercase tracking-[0.2em] hover:bg-gold transition"
                >
                  Enter the collection
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/simulate" className="text-[13px] text-stone hover:text-parchment border-b border-stone pb-1 transition">
                  Run an alternate history
                </Link>
              </div>
            </div>
            <div className="lg:col-span-4 lg:border-l border-stone lg:pl-10">
              <p className="museum-label">Accession note</p>
              <p className="mt-5 font-serif italic text-[22px] leading-snug text-parchment/85">
                “Where evidence exists we cite it. Where scholars disagree we say so. Where we project, we mark the
                confidence and the assumptions.”
              </p>
              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-stone pt-6">
                {[
                  ["8", "halls"],
                  ["5", "horizons"],
                  ["∞", "questions"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <dt className="font-serif text-3xl text-gold-soft">{v}</dt>
                    <dd className="museum-label mt-1 text-stone">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ HALLS ══════════ */}
      <section id="halls" className="relative border-t border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="grid lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="museum-label">Floor plan</p>
              <h2 className="serif-display mt-5 text-4xl md:text-6xl text-parchment leading-[1.02]">
                Eight halls, one continuous argument about how the world became this way.
              </h2>
            </div>
            <p className="lg:col-span-5 lg:pl-10 lg:border-l border-stone text-[15px] leading-relaxed">
              Each hall is a distinct instrument, not a chat window with a new label. They share one entity graph, so a
              figure you interview is the same figure the atlas maps and the simulator perturbs.
            </p>
          </div>

          <div className="mt-16 border-t border-stone">
            {HALLS.map((h) => (
              <Link
                key={h.name}
                to={h.to}
                className="group grid grid-cols-[auto_minmax(0,1fr)] md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-2 border-b border-stone py-7 hover:bg-obsidian-2 transition px-1"
              >
                <span className="font-mono text-[11px] text-gold tracking-[0.2em]">{h.n}</span>
                <h3 className="font-serif text-2xl md:text-3xl text-parchment group-hover:text-gold-soft transition">{h.name}</h3>
                <p className="col-span-2 md:col-span-1 text-[14px] leading-relaxed text-stone/90">{h.desc}</p>
                <ArrowUpRight className="hidden md:block h-4 w-4 text-stone group-hover:text-gold transition" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ PORTRAIT GALLERY ══════════ */}
      <section id="gallery" className="bg-obsidian-2 border-y border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="museum-label">Gallery 03 · Portraits</p>
              <h2 className="serif-display mt-5 text-4xl md:text-6xl text-parchment leading-[1.02]">
                Ask them yourself.
              </h2>
            </div>
            <Link to="/figures" className="text-[12px] uppercase tracking-[0.2em] text-gold-soft border-b border-gold pb-1 hover:text-parchment transition">
              All portraits
            </Link>
          </div>

          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {FIGURES.slice(0, 6).map((f) => (
              <Link key={f.id} to="/figures" className="group block">
                <div className="relative overflow-hidden gilt-frame bg-obsidian">
                  <img
                    src={f.image}
                    alt={`Painted portrait of ${f.name}`}
                    width={820}
                    height={1024}
                    loading="lazy"
                    className="w-full aspect-[4/5] object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.03] transition duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-obsidian to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-6">
                    <p className="museum-label">{f.years}</p>
                    <h3 className="font-serif text-3xl text-parchment mt-1">{f.name}</h3>
                  </div>
                </div>
                <p className="mt-4 text-[13px] text-stone/90 font-serif italic">“{f.epigraph}”</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ ATLAS BAND ══════════ */}
      <section className="relative overflow-hidden">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[420px]">
            <img
              src={atlasPreview}
              alt="Antique world atlas with engraved coastlines and trade routes"
              width={1600}
              height={912}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian/70 via-transparent to-obsidian" />
          </div>
          <div className="px-6 md:px-14 py-20 md:py-28 flex flex-col justify-center">
            <p className="museum-label">Gallery 04 · Atlas & graph</p>
            <h2 className="serif-display mt-5 text-4xl md:text-5xl text-parchment leading-[1.05]">
              Geography, joined to causation.
            </h2>
            <p className="mt-7 text-[15px] leading-relaxed max-w-lg">
              Empires, cities, campaigns and ideas placed in space and time, then linked by a graph of documented
              relations — succeeded by, conquered by, enabled, spread through. Pull one thread and see what moves.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 max-w-md border-t border-stone pt-6">
              {["Entity graph", "Temporal filter", "Regional overlays", "Pinned dossiers"].map((f) => (
                <p key={f} className="text-[13px] text-stone flex items-baseline gap-3">
                  <span className="text-gold">·</span> {f}
                </p>
              ))}
            </div>
            <Link to="/atlas" className="mt-10 inline-flex items-center gap-3 text-[12px] uppercase tracking-[0.2em] text-gold-soft border-b border-gold pb-1 w-fit hover:text-parchment transition">
              Open the atlas <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════ TIMELINE WALL ══════════ */}
      <section className="bg-obsidian-2 border-y border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24">
          <p className="museum-label">Gallery 05 · The timeline wall</p>
          <h2 className="serif-display mt-5 text-4xl md:text-5xl text-parchment leading-[1.05] max-w-2xl">
            Three hundred millennia, hung on one wall.
          </h2>
          <div className="mt-14 grid md:grid-cols-5 gap-px bg-stone/20 border border-stone">
            {ERAS.map((e) => (
              <Link key={e.id} to="/timeline" className="group bg-obsidian-2 hover:bg-obsidian-3 p-7 transition">
                <p className="font-mono text-[10px] text-gold tracking-[0.18em]">{e.span}</p>
                <h3 className="font-serif text-2xl text-parchment mt-3 group-hover:text-gold-soft transition">{e.label}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-stone/85">{e.headline}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ CIVILIZATIONS ══════════ */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-32">
        <p className="museum-label">Gallery 06 · Civilization halls</p>
        <h2 className="serif-display mt-5 text-4xl md:text-6xl text-parchment leading-[1.02] max-w-3xl">
          Civilizations examined as systems, not stories.
        </h2>
        <div className="mt-14 space-y-6">
          {CIVILIZATIONS.map((c, i) => (
            <Link
              key={c.id}
              to="/civilizations"
              className={`group grid lg:grid-cols-2 border border-stone overflow-hidden ${i % 2 ? "lg:[direction:rtl]" : ""}`}
            >
              <div className="relative min-h-[300px] overflow-hidden">
                <img
                  src={c.image}
                  alt={`${c.name} architecture`}
                  width={1408}
                  height={912}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 to-transparent" />
              </div>
              <div className="p-8 md:p-12 bg-obsidian-2 [direction:ltr]">
                <p className="font-mono text-[10px] text-gold tracking-[0.18em]">{c.span}</p>
                <h3 className="serif-display text-4xl md:text-5xl text-parchment mt-3">{c.name}</h3>
                <p className="mt-5 text-[15px] leading-relaxed text-stone/90">{c.thesis}</p>
                <p className="mt-6 font-serif italic text-[15px] text-gold-soft">{c.counterfactual}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ══════════ METHOD ══════════ */}
      <section id="method" className="relative border-y border-stone overflow-hidden">
        <img
          src={laboratory}
          alt="A historian's desk with manuscripts, maps and a brass magnifier"
          width={1600}
          height={1008}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-obsidian/80" />
        <div className="relative max-w-[1400px] mx-auto px-6 md:px-10 py-24 md:py-32 grid lg:grid-cols-12 gap-14">
          <div className="lg:col-span-5">
            <p className="museum-label">Gallery 07 · Method</p>
            <h2 className="serif-display mt-5 text-4xl md:text-6xl text-parchment leading-[1.02]">
              Reasoned,
              <br />
              <em className="text-gold-soft">not guessed.</em>
            </h2>
            <p className="mt-8 font-serif italic text-lg text-parchment/70 max-w-md leading-relaxed">
              A counterfactual is only worth reading if its assumptions are visible. Four disciplines hold from the first
              question to the final citation.
            </p>
          </div>
          <div className="lg:col-span-7 grid gap-10">
            {[
              { n: "01", t: "Anchored in evidence", b: "Every claim marks itself as established fact, scholarly interpretation, or model projection. Where historians disagree, both readings are given." },
              { n: "02", t: "Causal chains, not vibes", b: "Divergences propagate through 5, 10, 25, 50 and 100-year horizons with the driving variables exposed and perturbable." },
              { n: "03", t: "Confidence & dissent", b: "Each outcome carries a confidence band. Competing schools sit side by side instead of being smoothed into consensus." },
              { n: "04", t: "Sources on demand", b: "Books, papers, archives and primary documents are citable for any substantive claim — and when no source exists, that is stated." },
            ].map((s) => (
              <div key={s.n} className="grid grid-cols-[auto_minmax(0,1fr)] gap-8 border-b border-stone pb-9 last:border-none">
                <span className="font-mono text-gold text-[12px] tracking-[0.2em]">{s.n}</span>
                <div className="min-w-0">
                  <h3 className="font-serif text-2xl md:text-3xl text-parchment">{s.t}</h3>
                  <p className="text-[14px] text-stone/90 mt-3 leading-relaxed">{s.b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ CTA ══════════ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.12] text-gold">
          <CompassRose size={620} />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 py-28 md:py-36 text-center">
          <p className="museum-label">Admission</p>
          <h2 className="serif-display mt-6 text-5xl md:text-7xl text-parchment leading-[1] gilt-press">
            The past is fixed.
            <br />
            <em className="text-gold-soft">Your reading of it is not.</em>
          </h2>
          <p className="mt-8 text-[16px] text-stone max-w-xl mx-auto leading-relaxed">
            Create an account and run your first counterfactual in under a minute. Every report is citable, shareable, and
            marked with its own uncertainty.
          </p>
          <Link
            to={enter}
            className="mt-12 inline-flex items-center gap-3 bg-parchment text-obsidian px-10 py-5 text-[12px] uppercase tracking-[0.2em] hover:bg-gold transition"
          >
            Enter the collection <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ══════════ COLOPHON ══════════ */}
      <footer className="border-t border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 flex flex-col md:flex-row justify-between gap-5 text-[11px] text-stone/70">
          <div className="flex items-center gap-4 [&_.text-ink]:text-parchment [&_.eyebrow]:text-gold">
            <BrandMark compact />
            <span className="font-serif italic text-[13px]">HistoryVerse AI — historical intelligence & counterfactual simulation.</span>
          </div>
          <p className="font-mono uppercase tracking-[0.2em]">© {new Date().getFullYear()} · Set in Cormorant & Inter</p>
        </div>
      </footer>
    </div>
  );
}
