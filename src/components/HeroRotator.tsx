import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { EXHIBITS } from "@/data/exhibits";

/** Cinematic civilization rotator: random opening scene, slow cross-fades, no carousel chrome. */
export function HeroRotator() {
  // Deterministic on the server; the random opening scene is chosen after hydration.
  const [offset, setOffset] = useState(0);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setOffset(Math.floor(Math.random() * EXHIBITS.length));
    const t = setInterval(() => setStep((s) => s + 1), 9000);
    return () => clearInterval(t);
  }, []);

  const order = Array.from({ length: EXHIBITS.length }, (_, i) => (offset + i) % EXHIBITS.length);
  const active = order[step % order.length]!;

  return (
    <section className="relative min-h-[100svh] flex items-end overflow-hidden vignette">
      {order.map((idx, i) => {
        const e = EXHIBITS[idx]!;
        const shown = i === step % order.length;
        return (
          <img
            key={e.slug}
            src={e.image}
            alt={`${e.name} — ${e.tagline}`}
            width={1920}
            height={1080}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover kenburns transition-opacity duration-[1600ms] ease-in-out ${shown ? "opacity-100" : "opacity-0"}`}
          />
        );
      })}
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-obsidian/70" />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-10 pb-16 md:pb-24 pt-32">
        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <h1 className="serif-display text-[13vw] leading-[0.86] md:text-[112px] text-parchment gilt-press">
              History is not
              <br />
              <em className="text-gold-soft">the past.</em>
            </h1>
            <div className="mt-8 h-px w-40 bg-gradient-to-r from-gold via-gold/40 to-transparent" />
            <p className="mt-7 max-w-xl text-[17px] leading-relaxed text-stone">
              Explore civilizations, people, conflicts and ideas across thousands of years.
            </p>
            <Link
              to="/explore"
              className="group mt-10 inline-flex items-center gap-3 bg-parchment text-obsidian px-9 py-4 text-[12px] uppercase tracking-[0.22em] hover:bg-gold transition"
            >
              Explore history
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Wall label for the scene currently on view */}
          <div key={EXHIBITS[active]!.slug} className="lg:col-span-4 lg:border-l border-stone lg:pl-10 rise-in">
            <p className="museum-label">On view</p>
            <h2 className="serif-display mt-4 text-4xl text-parchment leading-tight">{EXHIBITS[active]!.name}</h2>
            <p className="font-mono text-[11px] tracking-[0.2em] text-gold mt-3">{EXHIBITS[active]!.span}</p>
            <p className="mt-5 font-serif italic text-[17px] text-parchment/75 leading-snug">{EXHIBITS[active]!.tagline}</p>
            <p className="mt-4 text-[12px] text-stone/80">{EXHIBITS[active]!.metadata}</p>
            <Link
              to="/civilizations/$slug"
              params={{ slug: EXHIBITS[active]!.slug }}
              className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-gold-soft border-b border-gold pb-1 hover:text-parchment transition"
            >
              Enter the exhibition <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
