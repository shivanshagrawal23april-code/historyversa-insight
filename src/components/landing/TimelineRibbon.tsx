import { useState } from "react";

/**
 * TimelineRibbon — a horizontally scrollable, era-marked chronology for the
 * landing page. Renders eras + notable events with elegant tick marks.
 *
 * Not the full "infinite zoom" timeline (that lives at /timeline), but a
 * cinematic taste of it. Users can drag / scroll / click an event to focus.
 */

type Era = {
  key: string;
  label: string;
  from: number;   // year (negative = BCE)
  to: number;
  hue: string;    // css color
};

type Event = {
  year: number;
  title: string;
  where: string;
};

const ERAS: Era[] = [
  { key: "prehistoric", label: "Prehistoric",       from: -10000, to: -3000, hue: "#4A3D2B" },
  { key: "ancient",     label: "Ancient",           from:  -3000, to:  -500, hue: "#6B5325" },
  { key: "classical",   label: "Classical",         from:   -500, to:   500, hue: "#8B6F3E" },
  { key: "medieval",    label: "Middle Ages",       from:    500, to:  1500, hue: "#B8934A" },
  { key: "early-modern",label: "Early Modern",      from:   1500, to:  1750, hue: "#D4B26A" },
  { key: "industrial",  label: "Industrial Age",    from:   1750, to:  1914, hue: "#7CA7D9" },
  { key: "modern",      label: "Modern",            from:   1914, to:  2000, hue: "#6B9E9A" },
  { key: "contemporary",label: "Contemporary",      from:   2000, to:  2100, hue: "#9B3B2C" },
];

const EVENTS: Event[] = [
  { year: -3100, title: "Egypt unified",                   where: "Nile Valley" },
  { year: -2560, title: "Great Pyramid of Giza",           where: "Egypt" },
  { year: -776,  title: "First Olympic Games",             where: "Greece" },
  { year: -509,  title: "Roman Republic founded",          where: "Italy" },
  { year: -336,  title: "Alexander begins conquests",      where: "Macedon" },
  { year:  -221, title: "Qin unifies China",               where: "East Asia" },
  { year:    27, title: "Roman Empire begins",             where: "Mediterranean" },
  { year:   313, title: "Edict of Milan",                  where: "Rome" },
  { year:   622, title: "Hijra — Islamic calendar begins", where: "Arabia" },
  { year:   800, title: "Charlemagne crowned",             where: "Aachen" },
  { year:  1206, title: "Genghis Khan proclaimed",         where: "Mongolia" },
  { year:  1453, title: "Fall of Constantinople",          where: "Bosphorus" },
  { year:  1492, title: "Columbus reaches Americas",       where: "Caribbean" },
  { year:  1687, title: "Newton's Principia",              where: "England" },
  { year:  1789, title: "French Revolution",               where: "France" },
  { year:  1859, title: "On the Origin of Species",        where: "England" },
  { year:  1914, title: "World War I begins",              where: "Europe" },
  { year:  1945, title: "Atomic age begins",               where: "New Mexico" },
  { year:  1969, title: "Apollo 11 lands on Moon",         where: "Sea of Tranquility" },
  { year:  1989, title: "Berlin Wall falls",               where: "Germany" },
  { year:  2007, title: "iPhone unveiled",                 where: "San Francisco" },
];

const FROM = -3200;
const TO = 2100;
const SPAN = TO - FROM;

function fmt(y: number) {
  if (y < 0) return `${Math.abs(y).toLocaleString()} BCE`;
  return `${y} CE`;
}

export function TimelineRibbon() {
  const [active, setActive] = useState<number>(1453);
  const activeEv = EVENTS.find((e) => e.year === active) ?? EVENTS[EVENTS.length - 5];

  return (
    <div className="w-full">
      {/* Era band */}
      <div className="relative h-14 rounded-sm overflow-hidden border border-slate-panel bg-graphite">
        <div className="absolute inset-0 flex">
          {ERAS.map((era) => {
            const w = ((era.to - era.from) / SPAN) * 100;
            return (
              <div
                key={era.key}
                className="relative border-r border-obsidian/60 last:border-none flex items-center px-3 overflow-hidden"
                style={{ width: `${w}%`, background: `linear-gradient(180deg, ${era.hue}22, ${era.hue}08)` }}
              >
                <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-ivory-soft whitespace-nowrap">
                  {era.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tick axis */}
      <div className="relative mt-2 h-8">
        {[-3000, -2000, -1000, 0, 500, 1000, 1500, 1800, 1900, 2000].map((y) => {
          const left = ((y - FROM) / SPAN) * 100;
          return (
            <div key={y} className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `${left}%` }}>
              <div className="h-2 w-px bg-slate-panel/80 mx-auto" />
              <span className="text-[9px] font-mono text-ivory-soft/60 mt-1 block">{fmt(y)}</span>
            </div>
          );
        })}
      </div>

      {/* Event beacons */}
      <div className="relative h-24 mt-2 border-t border-slate-panel/60">
        {EVENTS.map((ev) => {
          const left = ((ev.year - FROM) / SPAN) * 100;
          const isActive = ev.year === active;
          return (
            <button
              key={ev.year}
              onClick={() => setActive(ev.year)}
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center group"
              style={{ left: `${left}%` }}
              aria-label={`${ev.title} — ${fmt(ev.year)}`}
            >
              <span
                className={`h-2 w-2 rounded-full transition-all ${isActive ? "bg-gold shadow-[0_0_16px_rgba(212,178,106,0.7)] scale-125" : "bg-ivory-soft/40 group-hover:bg-gold"}`}
              />
              <span className={`h-8 w-px transition-colors ${isActive ? "bg-gold" : "bg-slate-panel/50 group-hover:bg-gold/60"}`} />
            </button>
          );
        })}
      </div>

      {/* Event detail */}
      <div className="museum-card px-5 py-4 mt-2 flex items-baseline justify-between gap-6">
        <div>
          <p className="eyebrow text-[9px]">{fmt(activeEv.year)} · {activeEv.where}</p>
          <h4 className="font-serif text-2xl text-ivory mt-1">{activeEv.title}</h4>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-widest text-ivory-soft">
          {EVENTS.indexOf(activeEv) + 1} / {EVENTS.length}
        </span>
      </div>
    </div>
  );
}
