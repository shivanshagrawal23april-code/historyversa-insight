import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { ChatInterface } from "./_authenticated.explore";
import { FIGURES, type Figure } from "@/data/museum";

export const Route = createFileRoute("/_authenticated/figures")({
  validateSearch: (search: Record<string, unknown>): { f?: string } =>
    typeof search.f === "string" ? { f: search.f } : {},

  head: () => ({
    meta: [
      { title: "Portrait Gallery — Interview Historical Figures | HistoryVerse AI" },
      { name: "description", content: "Interview historical figures who answer from their documented character, correspondence and constraints." },
      { property: "og:title", content: "Portrait Gallery — HistoryVerse AI" },
      { property: "og:description", content: "Sit across the table from Caesar, Cleopatra, Ibn Khaldun, Curie and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const { f } = Route.useSearch();
  const [active, setActive] = useState<Figure | null>(null);

  useEffect(() => {
    if (!f) return;
    const match = FIGURES.find((x) => x.id === f);
    if (match) setActive(match);
  }, [f]);


  if (active) {
    return (
      <div className="bg-obsidian min-h-screen">
        <div className="border-b border-stone bg-obsidian-2">
          <div className="px-6 py-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
            <button
              onClick={() => setActive(null)}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-gold-soft hover:text-parchment transition shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Gallery
            </button>
            <div className="min-w-0 flex items-center gap-3">
              <img src={active.image} alt="" width={820} height={1024} className="h-9 w-9 rounded-full object-cover shrink-0" />
              <p className="truncate font-serif text-lg text-parchment">
                {active.name} <span className="text-stone text-[13px]">· {active.years}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="bg-parchment text-ink">
          <ChatInterface
            key={active.id}
            mode="figure"
            title={active.name}
            eyebrow="In conversation"
            subtitlePlaceholder={`Ask ${active.name} anything…`}
            subjectField={{ label: "Figure", placeholder: "Name a figure" }}
            initialSubject={active.name}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-obsidian min-h-screen text-stone">
      <header className="relative border-b border-stone px-6 md:px-12 pt-16 pb-14">
        <p className="museum-label">Gallery III · Portraits</p>
        <h1 className="serif-display mt-5 text-5xl md:text-7xl text-parchment leading-[0.95] gilt-press">
          The people who
          <br />
          <em className="text-gold-soft">made the record.</em>
        </h1>
        <div className="mt-8 h-px w-40 bg-gradient-to-r from-gold via-gold/40 to-transparent" />
        <p className="mt-7 max-w-2xl text-[15px] leading-relaxed">
          Each portrait opens a conversation grounded in documented personality, correspondence, and the limits of what
          that person could have known. Where a figure would have been wrong, they are allowed to be wrong — and the
          record says so.
        </p>
      </header>

      <div className="px-6 md:px-12 py-16 grid sm:grid-cols-2 xl:grid-cols-3 gap-10">
        {FIGURES.map((f, i) => (
          <article key={f.id} className="group">
            <button onClick={() => setActive(f)} className="block w-full text-left">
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
                <span className="absolute top-5 right-5 font-mono text-[10px] tracking-[0.2em] text-gold/80">
                  № {String(i + 1).padStart(2, "0")}
                </span>
                <div className="absolute bottom-0 inset-x-0 p-6">
                  <p className="museum-label">{f.years} · {f.region}</p>
                  <h2 className="font-serif text-3xl text-parchment mt-1">{f.name}</h2>
                  <p className="text-[12px] text-stone mt-1">{f.role}</p>
                </div>
              </div>
            </button>

            <p className="mt-5 font-serif italic text-[16px] text-gold-soft">“{f.epigraph}”</p>
            <p className="mt-3 text-[13px] leading-relaxed text-stone/85">{f.note}</p>

            <ul className="mt-5 border-t border-stone">
              {f.openings.map((o) => (
                <li key={o}>
                  <button
                    onClick={() => setActive(f)}
                    className="w-full text-left flex items-baseline gap-3 py-3 border-b border-stone text-[13px] text-stone hover:text-parchment transition"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-gold shrink-0 mt-0.5" />
                    <span className="font-serif italic">{o}</span>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
