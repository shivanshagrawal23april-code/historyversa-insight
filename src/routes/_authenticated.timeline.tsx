import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ERAS } from "@/data/museum";

export const Route = createFileRoute("/_authenticated/timeline")({
  head: () => ({
    meta: [
      { title: "The Timeline Wall — HistoryVerse AI" },
      { name: "description", content: "Three hundred millennia of history hung on one wall: navigate era by era from deep prehistory to the present." },
      { property: "og:title", content: "The Timeline Wall — HistoryVerse AI" },
      { property: "og:description", content: "Navigate the historical record era by era, marker by marker." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TimelineWall,
});

function TimelineWall() {
  const [active, setActive] = useState(ERAS[2]!.id);
  const era = ERAS.find((e) => e.id === active)!;

  return (
    <div className="bg-obsidian min-h-screen text-stone">
      <header className="border-b border-stone px-6 md:px-12 pt-16 pb-14">
        <p className="museum-label">Gallery V · The timeline wall</p>
        <h1 className="serif-display mt-5 text-5xl md:text-7xl text-parchment leading-[0.95] gilt-press">
          Three hundred millennia,
          <br />
          <em className="text-gold-soft">hung on one wall.</em>
        </h1>
        <div className="mt-8 h-px w-40 bg-gradient-to-r from-gold via-gold/40 to-transparent" />
      </header>

      {/* the wall */}
      <div className="px-6 md:px-12 pt-12">
        <div className="relative">
          <div className="absolute left-0 right-0 top-[46px] h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
          <div className="relative grid grid-cols-2 md:grid-cols-5 gap-px">
            {ERAS.map((e) => {
              const on = e.id === active;
              return (
                <button
                  key={e.id}
                  onClick={() => setActive(e.id)}
                  className="group text-left pt-0 pb-8"
                  aria-current={on ? "true" : undefined}
                >
                  <p className={`font-mono text-[10px] tracking-[0.16em] transition ${on ? "text-gold" : "text-stone/60 group-hover:text-stone"}`}>
                    {e.span}
                  </p>
                  <span
                    className={`mt-4 block h-3 w-3 rounded-full border transition ${on ? "bg-gold border-gold scale-125" : "bg-obsidian border-stone group-hover:border-gold"}`}
                  />
                  <h2 className={`mt-5 font-serif text-xl md:text-2xl transition ${on ? "text-parchment" : "text-stone group-hover:text-parchment"}`}>
                    {e.label}
                  </h2>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* the selected era plate */}
      <section className="px-6 md:px-12 pb-24">
        <div className="border border-stone bg-obsidian-2 p-8 md:p-14 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <p className="museum-label">{era.span}</p>
            <h3 className="serif-display mt-4 text-4xl md:text-6xl text-parchment leading-[1.02]">{era.headline}</h3>
            <p className="mt-7 text-[16px] leading-relaxed max-w-xl">{era.blurb}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-3 bg-parchment text-obsidian px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-gold transition"
              >
                Interrogate this era <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/simulate"
                className="inline-flex items-center gap-3 border border-gold text-gold-soft px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-gold hover:text-obsidian transition"
              >
                Diverge from it
              </Link>
            </div>
          </div>
          <ul className="lg:col-span-5 lg:border-l border-stone lg:pl-10">
            <p className="museum-label mb-4">Selected markers</p>
            {era.markers.map((m) => (
              <li key={m.year} className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-5 border-b border-stone py-4">
                <span className="font-mono text-[11px] text-gold whitespace-nowrap">{m.year}</span>
                <span className="font-serif text-[17px] text-parchment/90">{m.event}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
