import { useEffect, useState } from "react";

const LINES = [
  "Entering the archive…",
  "Cross-referencing the chronology…",
  "Charting the territory…",
  "Weighing the evidence…",
  "Consulting dissenting historians…",
  "Drafting the dossier…",
];

const DATES = [
  "3100 BCE", "1750 BCE", "776 BCE", "509 BCE", "221 BCE", "44 BCE", "117 CE",
  "330 CE", "476 CE", "622 CE", "800 CE", "1066", "1206", "1453", "1526",
  "1687", "1789", "1815", "1914", "1969",
];

/**
 * The HistoryVerse loading experience: dark archival atmosphere, ancient
 * cartography drawing itself, a timeline travelling through dates, drifting
 * gold particles. Replaces spinners everywhere.
 */
export function ArchiveLoading({
  note = "Archive",
  compact = false,
}: {
  note?: string;
  compact?: boolean;
}) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 1500);
    return () => clearInterval(t);
  }, []);

  const [dateIdx, setDateIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDateIdx((v) => v + 1), 220);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className={`relative overflow-hidden bg-obsidian border border-gold/25 ${compact ? "px-5 py-5" : "px-7 py-10"}`}
      role="status"
      aria-live="polite"
    >
      {/* cartography */}
      <svg
        viewBox="0 0 400 200"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-[0.42]"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="hv-sweep" x1="0" x2="1">
            <stop offset="0%" stopColor="#B08A45" stopOpacity="0" />
            <stop offset="55%" stopColor="#CBA766" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#B08A45" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke="#B08A45" strokeOpacity="0.5" fill="none" strokeWidth="0.5">
          {[30, 60, 90, 120, 150, 170].map((y) => (
            <line key={y} x1="0" y1={y} x2="400" y2={y} />
          ))}
          {[40, 90, 140, 190, 240, 290, 340].map((x) => (
            <path key={x} d={`M ${x} 10 Q ${x + 18} 100 ${x} 190`} />
          ))}
        </g>
        <g stroke="#CBA766" fill="none" strokeWidth="0.9" className="cartograph">
          <path d="M 52 96 q 22 -30 54 -18 t 44 -14 q 30 -6 40 18 t -18 40 q -28 22 -62 12 t -58 -38 z" />
          <path d="M 196 118 q 26 -34 62 -22 t 58 6 q 26 10 14 40 t -60 26 q -44 2 -62 -20 z" />
          <circle cx="120" cy="86" r="2.4" />
          <circle cx="258" cy="120" r="2.4" />
          <path d="M 120 86 q 70 -22 138 34" strokeDasharray="3 4" strokeOpacity="0.8" />
        </g>
        <rect x="0" y="0" width="120" height="200" fill="url(#hv-sweep)" className="hv-sweep" />
      </svg>

      {/* particles */}
      <div aria-hidden="true" className="absolute inset-0">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-[2px] w-[2px] rounded-full bg-gold"
            style={{
              left: `${(i * 37) % 97}%`,
              top: `${(i * 53) % 88}%`,
              opacity: 0.5,
              animation: `motefloat ${6 + (i % 5) * 1.4}s ease-in-out ${i * 0.4}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-obsidian/20" />

      <div className="relative">
        <div className="flex items-baseline gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">{note}</p>
          <span className="h-px flex-1 bg-gold/25" />
          <span className="font-mono text-[10px] tracking-[0.2em] text-gold-soft tabular-nums">
            {DATES[dateIdx % DATES.length]}
          </span>
        </div>

        <p key={tick} className={`mt-4 font-serif italic text-parchment rise-in ${compact ? "text-xl" : "text-3xl"}`}>
          {LINES[tick % LINES.length]}
        </p>

        {/* timeline travelling through dates */}
        <div className="mt-6 relative h-px w-full bg-gold/20 overflow-hidden">
          <span className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-gold to-transparent hv-rail" />
        </div>
        <div className="mt-3 flex justify-between font-mono text-[9px] tracking-[0.18em] text-stone/70">
          <span>PREHISTORY</span>
          <span>ANTIQUITY</span>
          <span>MEDIEVAL</span>
          <span>MODERN</span>
        </div>
      </div>
    </div>
  );
}

export default ArchiveLoading;
