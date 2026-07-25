/**
 * Ambient cinematic layer for HistoryVerse.
 * Deep obsidian vignette · warm gold lamp glow · drifting motes ·
 * subtle grain. Purely decorative — pointer-events-none, behind content.
 */
export function Ambience({
  intensity = "normal",
  variant = "obsidian",
}: {
  intensity?: "subtle" | "normal" | "rich";
  variant?: "obsidian" | "stellar";
}) {
  const grain = intensity === "rich" ? 0.35 : intensity === "subtle" ? 0.12 : 0.22;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Base obsidian wash */}
      <div className="absolute inset-0" style={{ background: "#0C0E13" }} />

      {/* Optional star field for cinematic hero */}
      {variant === "stellar" && <div className="star-field absolute inset-0 opacity-70" />}

      {/* Warm lamp glow — top left, museum spotlight */}
      <div
        className="absolute -top-40 -left-40 h-[680px] w-[680px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(212, 178, 106, 0.10) 0%, rgba(212, 178, 106, 0.04) 40%, transparent 70%)",
        }}
      />
      {/* Cool wash — bottom right */}
      <div
        className="absolute -bottom-52 -right-40 h-[720px] w-[720px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 167, 217, 0.06) 0%, rgba(124, 167, 217, 0.02) 40%, transparent 70%)",
        }}
      />

      {/* Vignette — pulls attention centre */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(8, 9, 12, 0.75) 100%)",
        }}
      />

      {/* Grain */}
      <div className="paper-grain absolute inset-0" style={{ opacity: grain }} />

      {/* Drifting motes — gold dust */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <radialGradient id="mote">
            <stop offset="0%" stopColor="#D4B26A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#D4B26A" stopOpacity="0" />
          </radialGradient>
        </defs>
        {MOTES.map((m, i) => (
          <circle
            key={i}
            cx={`${m.x}%`}
            cy={`${m.y}%`}
            r={m.r}
            fill="url(#mote)"
            style={{
              animation: `motefloat ${m.dur}s ease-in-out ${m.delay}s infinite alternate`,
              transformOrigin: "center",
            }}
          />
        ))}
      </svg>
    </div>
  );
}

// Hand-picked scatter so SSR stays stable.
const MOTES = [
  { x: 8, y: 18, r: 1.4, dur: 22, delay: 0 },
  { x: 22, y: 74, r: 1.0, dur: 28, delay: 3 },
  { x: 41, y: 32, r: 1.9, dur: 26, delay: 1 },
  { x: 55, y: 88, r: 1.2, dur: 30, delay: 6 },
  { x: 63, y: 12, r: 0.9, dur: 24, delay: 2 },
  { x: 71, y: 58, r: 1.6, dur: 32, delay: 4 },
  { x: 84, y: 40, r: 1.3, dur: 27, delay: 5 },
  { x: 92, y: 78, r: 0.8, dur: 25, delay: 7 },
  { x: 17, y: 48, r: 1.1, dur: 29, delay: 8 },
  { x: 34, y: 62, r: 0.7, dur: 21, delay: 9 },
  { x: 48, y: 20, r: 1.5, dur: 33, delay: 2.5 },
  { x: 78, y: 25, r: 1.0, dur: 26, delay: 4.5 },
];
