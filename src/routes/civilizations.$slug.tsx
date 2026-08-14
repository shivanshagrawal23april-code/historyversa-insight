import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { EXHIBIT_BY_SLUG, EXHIBITS, type Exhibit } from "@/data/exhibits";
import { BrandMark } from "@/components/BrandMark";

export const Route = createFileRoute("/civilizations/$slug")({
  loader: ({ params }) => {
    const exhibit = EXHIBIT_BY_SLUG[params.slug];
    if (!exhibit) throw notFound();
    return { exhibit };
  },
  head: ({ params, loaderData }) => {
    const name = loaderData?.exhibit.name ?? "Civilization";
    const desc = `${name}, ${loaderData?.exhibit.span ?? ""} — origins, government, economy, culture, decline and legacy, with key figures and a chronology.`;
    const url = `https://historyversa-insight.vercel.app/civilizations/${params.slug}`;
    return {
      meta: [
        { title: `${name} — HistoryVersa Exhibition` },
        { name: "description", content: desc },
        { property: "og:title", content: `${name} — HistoryVersa Exhibition` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Exhibition,
});

function Exhibition() {
  const { exhibit: e } = Route.useLoaderData() as { exhibit: Exhibit };
  const related = e.related.map((s) => EXHIBIT_BY_SLUG[s]).filter(Boolean);

  return (
    <div className="bg-obsidian min-h-screen text-stone">
      <header className="fixed top-0 inset-x-0 z-40 bg-obsidian/80 backdrop-blur-md border-b border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-6">
          <div className="min-w-0 [&_.text-ink]:text-parchment [&_.eyebrow]:text-gold"><BrandMark /></div>
          <Link to="/civilizations" className="text-[11px] uppercase tracking-[0.2em] text-gold-soft border-b border-gold pb-1 hover:text-parchment transition shrink-0">
            All civilizations
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative min-h-[86svh] flex items-end overflow-hidden vignette">
        <img src={e.image} alt={`${e.name} — ${e.tagline}`} width={1920} height={1080} className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/70" />
        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-10 pb-16 pt-32">
          <p className="museum-label">Exhibition · {e.region}</p>
          <h1 className="serif-display mt-5 text-[12vw] md:text-[92px] leading-[0.88] text-parchment gilt-press">{e.name}</h1>
          <p className="font-mono text-[12px] tracking-[0.22em] text-gold mt-6">{e.span}</p>
          <p className="mt-5 font-serif italic text-2xl md:text-3xl text-parchment/80 max-w-2xl leading-snug">{e.tagline}</p>
        </div>
      </section>

      {/* SECTIONS */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 py-20 md:py-28 grid lg:grid-cols-12 gap-14">
        <nav className="lg:col-span-3 lg:sticky lg:top-24 self-start hidden lg:block">
          <p className="museum-label">Wall plan</p>
          <ul className="mt-5 space-y-2.5">
            {e.sections.map((s, i) => (
              <li key={s.label} className="flex items-baseline gap-3">
                <span className="font-mono text-[10px] text-gold">{String(i + 1).padStart(2, "0")}</span>
                <a href={`#${s.label.toLowerCase()}`} className="text-[13px] hover:text-parchment transition">{s.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-9 border-t border-stone">
          {e.sections.map((s, i) => (
            <article key={s.label} id={s.label.toLowerCase()} className="grid md:grid-cols-[110px_minmax(0,1fr)] gap-x-8 gap-y-3 border-b border-stone py-9 scroll-mt-24">
              <div>
                <span className="font-mono text-[10px] text-gold tracking-[0.2em]">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="museum-label mt-2">{s.label}</h2>
              </div>
              <p className="text-[15.5px] leading-[1.85] text-stone/95">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* KEY FIGURES */}
      <section className="bg-obsidian-2 border-y border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-20">
          <p className="museum-label">Key figures</p>
          <h2 className="serif-display mt-4 text-4xl md:text-5xl text-parchment">The people in the frame.</h2>
          <div className="mt-12 grid md:grid-cols-2 gap-px bg-stone/20 border border-stone">
            {e.figures.map((f) => (
              <div key={f.name} className="bg-obsidian-2 p-7">
                <h3 className="font-serif text-2xl text-parchment">{f.name}</h3>
                <p className="font-mono text-[10px] tracking-[0.18em] text-gold mt-2">{f.years}</p>
                <p className="mt-3 text-[14px] leading-relaxed text-stone/90">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHRONOLOGY */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 py-20">
        <p className="museum-label">Chronology</p>
        <h2 className="serif-display mt-4 text-4xl md:text-5xl text-parchment">The line of events.</h2>
        <ol className="mt-12 border-t border-stone">
          {e.events.map((ev) => (
            <li key={ev.year + ev.event} className="grid grid-cols-[130px_minmax(0,1fr)] items-baseline gap-6 border-b border-stone py-5">
              <span className="font-mono text-[11px] tracking-[0.16em] text-gold">{ev.year}</span>
              <span className="font-serif text-[19px] text-parchment/90">{ev.event}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link to="/timeline" className="inline-flex items-center gap-2 border border-gold text-gold-soft px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-gold hover:text-obsidian transition">
            Open the timeline <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/atlas" className="inline-flex items-center gap-2 border border-stone text-stone px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:text-parchment transition">
            See it on the atlas <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* RELATED */}
      <section className="border-t border-stone bg-obsidian-2">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-20">
          <p className="museum-label">Related civilizations</p>
          <div className="mt-10 grid md:grid-cols-3 gap-8">
            {related.map((r) => (
              <Link key={r!.slug} to="/civilizations/$slug" params={{ slug: r!.slug }} className="group block">
                <div className="relative overflow-hidden gilt-frame bg-obsidian">
                  <img src={r!.image} alt={r!.name} width={1920} height={1080} loading="lazy" className="w-full aspect-[4/3] object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.03] transition duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-6">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-gold">{r!.span}</p>
                    <h3 className="font-serif text-3xl text-parchment mt-1">{r!.name}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-stone">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 flex flex-wrap gap-5 justify-between text-[11px] text-stone/70">
          <span className="font-serif italic text-[13px]">HistoryVersa — a digital museum of history.</span>
          <span className="font-mono uppercase tracking-[0.2em]">{EXHIBITS.length} exhibitions on view</span>
        </div>
      </footer>
    </div>
  );
}
