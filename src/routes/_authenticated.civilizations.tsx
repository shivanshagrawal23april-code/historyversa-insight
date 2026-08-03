import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CIVILIZATIONS } from "@/data/museum";

export const Route = createFileRoute("/_authenticated/civilizations")({
  head: () => ({
    meta: [
      { title: "Civilization Halls — HistoryVerse AI" },
      { name: "description", content: "The great civilizations examined as systems: surplus, legitimacy, technology, and failure modes." },
      { property: "og:title", content: "Civilization Halls — HistoryVerse AI" },
      { property: "og:description", content: "Rome, Egypt, Byzantium and more, read as systems rather than stories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Civilizations,
});

function Civilizations() {
  return (
    <div className="bg-obsidian min-h-screen text-stone">
      <header className="border-b border-stone px-6 md:px-12 pt-16 pb-14">
        <p className="museum-label">Gallery VI · Civilization halls</p>
        <h1 className="serif-display mt-5 text-5xl md:text-7xl text-parchment leading-[0.95] gilt-press">
          Civilizations as
          <br />
          <em className="text-gold-soft">systems, not stories.</em>
        </h1>
        <div className="mt-8 h-px w-40 bg-gradient-to-r from-gold via-gold/40 to-transparent" />
        <p className="mt-7 max-w-2xl text-[15px] leading-relaxed">
          Every hall reads one civilization through the same four questions: where the surplus came from, how rule was
          legitimated, what technology it could reach, and which variable eventually broke it.
        </p>
      </header>

      {CIVILIZATIONS.map((c, i) => (
        <section key={c.id} className="relative border-b border-stone">
          <div className="relative h-[52vh] min-h-[340px] overflow-hidden vignette">
            <img
              src={c.image}
              alt={`${c.name} architecture`}
              width={1408}
              height={912}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-75 kenburns"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-obsidian/60" />
            <div className="absolute bottom-0 inset-x-0 px-6 md:px-12 pb-10 z-10">
              <p className="font-mono text-[10px] tracking-[0.2em] text-gold">
                Hall {String(i + 1).padStart(2, "0")} · {c.span} · {c.region}
              </p>
              <h2 className="serif-display text-5xl md:text-7xl text-parchment mt-3 gilt-press">{c.name}</h2>
            </div>
          </div>

          <div className="px-6 md:px-12 py-14 grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <p className="museum-label">Thesis</p>
              <p className="mt-4 font-serif text-2xl md:text-3xl leading-snug text-parchment/90">{c.thesis}</p>
              <Link
                to="/simulate"
                className="mt-10 inline-flex items-center gap-3 border border-gold text-gold-soft px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-gold hover:text-obsidian transition"
              >
                Simulate: {c.counterfactual.replace(/^What if /, "").replace(/\?$/, "")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <dl className="lg:col-span-5 lg:border-l border-stone lg:pl-10">
              <p className="museum-label mb-4">Wall label</p>
              {c.pillars.map((p) => (
                <div key={p.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-stone py-3.5">
                  <dt className="text-[12px] uppercase tracking-[0.14em] text-stone/70">{p.label}</dt>
                  <dd className="font-serif text-[17px] text-parchment text-right">{p.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}
    </div>
  );
}
