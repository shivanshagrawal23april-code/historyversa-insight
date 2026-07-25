import { useState, useEffect } from "react";

/**
 * InteractiveGlobe — a cinematic, rotatable, SVG-based Earth for the landing
 * page hero. Not a full geospatial engine (Three.js would replace this in
 * production for the /atlas route). Here it delivers premium feel with
 * near-zero payload: SPA-safe, SSR-safe, 60fps.
 *
 * Users can:
 *  · drag to spin the globe (mouse & touch)
 *  · click a civilization marker → surfaces era, region, quick facts
 *  · watch a slow ambient auto-rotation when idle
 */

type Civ = {
  id: string;
  name: string;
  era: string;
  region: string;
  /** Longitude (−180..180) and latitude (−90..90) — plotted onto sphere. */
  lon: number;
  lat: number;
  hint: string;
};

const CIVS: Civ[] = [
  { id: "rome",     name: "Roman Empire",     era: "27 BCE – 476 CE",   region: "Mediterranean",  lon:  12, lat:  41, hint: "Law, engineering, empire — the West's inheritance." },
  { id: "han",      name: "Han Dynasty",      era: "202 BCE – 220 CE",  region: "East Asia",      lon: 116, lat:  34, hint: "Paper, bureaucracy, silk — a millennium's template." },
  { id: "maurya",   name: "Mauryan India",    era: "322 – 185 BCE",     region: "South Asia",     lon:  85, lat:  25, hint: "Ashoka's edicts — statecraft and dharma." },
  { id: "egypt",    name: "Ancient Egypt",    era: "3100 – 30 BCE",     region: "Nile",           lon:  31, lat:  30, hint: "Three thousand years of continuous civilization." },
  { id: "persia",   name: "Achaemenid Persia",era: "550 – 330 BCE",     region: "Iranian plateau",lon:  53, lat:  32, hint: "The first true multinational empire." },
  { id: "maya",     name: "Maya",             era: "2000 BCE – 900 CE", region: "Mesoamerica",    lon: -89, lat:  17, hint: "Mathematics, astronomy, cities in the jungle." },
  { id: "inca",     name: "Inca",             era: "1438 – 1533",       region: "Andes",          lon: -72, lat: -13, hint: "The empire held together by roads and quipu." },
  { id: "mali",     name: "Mali Empire",      era: "1235 – 1670",       region: "West Africa",    lon:  -8, lat:  14, hint: "Timbuktu — the gold, salt, and manuscript kingdom." },
  { id: "abbasid",  name: "Abbasid Caliphate",era: "750 – 1258",        region: "Middle East",    lon:  44, lat:  33, hint: "Baghdad's House of Wisdom — translation and science." },
  { id: "vikings",  name: "Norse",            era: "793 – 1066",        region: "Scandinavia",    lon:  10, lat:  60, hint: "From Newfoundland to the Caspian Sea." },
  { id: "mongol",   name: "Mongol Empire",    era: "1206 – 1368",       region: "Eurasian steppe",lon: 106, lat:  47, hint: "The largest contiguous empire in history." },
  { id: "aksum",    name: "Kingdom of Aksum", era: "100 – 940",         region: "Horn of Africa", lon:  38, lat:  14, hint: "Coined its own currency; one of four great powers of late antiquity." },
];

export function InteractiveGlobe({ className = "" }: { className?: string }) {
  const [rot, setRot] = useState(20);             // rotation in degrees
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<string | null>("rome");

  // Auto-rotate when user isn't interacting
  useEffect(() => {
    if (dragging) return;
    const id = window.setInterval(() => setRot((r) => (r + 0.15) % 360), 50);
    return () => window.clearInterval(id);
  }, [dragging]);

  const R = 180;      // globe radius in svg units
  const CX = 200;
  const CY = 200;

  // Project a lat/lon onto our 2D globe view given the current rotation.
  const project = (lon: number, lat: number) => {
    const λ = ((lon + rot) * Math.PI) / 180;
    const φ = (lat * Math.PI) / 180;
    const x = CX + R * Math.cos(φ) * Math.sin(λ);
    const y = CY - R * Math.sin(φ);
    // z > 0 → front hemisphere (visible)
    const z = Math.cos(φ) * Math.cos(λ);
    return { x, y, z };
  };

  const sel = CIVS.find((c) => c.id === selected) ?? null;

  // Drag to rotate
  const onPointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    const startX = e.clientX;
    const startRot = rot;
    const move = (ev: PointerEvent) => setRot(startRot + (ev.clientX - startX) * 0.4);
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className={`relative ${className}`} aria-label="Interactive globe of civilizations">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-auto select-none touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={onPointerDown}
      >
        <defs>
          <radialGradient id="oceanSphere" cx="35%" cy="30%" r="75%">
            <stop offset="0%"  stopColor="#1B2333" />
            <stop offset="55%" stopColor="#0F141E" />
            <stop offset="100%" stopColor="#05070B" />
          </radialGradient>
          <radialGradient id="atmosphere" cx="50%" cy="50%" r="50%">
            <stop offset="88%" stopColor="rgba(212, 178, 106, 0)" />
            <stop offset="100%" stopColor="rgba(212, 178, 106, 0.35)" />
          </radialGradient>
          <radialGradient id="glow" cx="50%" cy="50%" r="60%">
            <stop offset="0%"  stopColor="rgba(212, 178, 106, 0.20)" />
            <stop offset="100%" stopColor="rgba(212, 178, 106, 0)" />
          </radialGradient>
          <linearGradient id="highlight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="rgba(244, 238, 225, 0.16)" />
            <stop offset="60%" stopColor="rgba(244, 238, 225, 0)" />
          </linearGradient>
        </defs>

        {/* Outer atmospheric glow */}
        <circle cx={CX} cy={CY} r={R + 30} fill="url(#glow)" />

        {/* Sphere ocean */}
        <circle cx={CX} cy={CY} r={R} fill="url(#oceanSphere)" stroke="#D4B26A" strokeWidth="0.6" opacity="0.95" />

        {/* Graticule — latitude lines */}
        <g stroke="rgba(212, 178, 106, 0.14)" strokeWidth="0.4" fill="none">
          {[-60, -30, 0, 30, 60].map((lat) => {
            const rY = R * Math.cos((lat * Math.PI) / 180);
            const cy = CY - R * Math.sin((lat * Math.PI) / 180);
            return <ellipse key={lat} cx={CX} cy={cy} rx={R} ry={rY / 6 + 4} />;
          })}
        </g>

        {/* Graticule — longitude lines */}
        <g stroke="rgba(212, 178, 106, 0.10)" strokeWidth="0.4" fill="none">
          {[0, 30, 60, 90, 120, 150].map((lon) => {
            const angle = ((lon + rot) * Math.PI) / 180;
            const rx = Math.abs(R * Math.sin(angle));
            const opacity = Math.abs(Math.cos(angle));
            return <ellipse key={lon} cx={CX} cy={CY} rx={rx || 0.1} ry={R} opacity={opacity} />;
          })}
        </g>

        {/* Stylised continent silhouettes — a mote in the ocean; not cartographic. */}
        <g fill="rgba(212, 178, 106, 0.28)" stroke="rgba(212, 178, 106, 0.55)" strokeWidth="0.35">
          {CONTINENT_BLOBS.map((blob, i) => (
            <ContinentBlob key={i} points={blob} rot={rot} R={R} CX={CX} CY={CY} />
          ))}
        </g>

        {/* Specular highlight */}
        <ellipse cx={CX - 55} cy={CY - 70} rx="80" ry="55" fill="url(#highlight)" />

        {/* Atmosphere ring */}
        <circle cx={CX} cy={CY} r={R} fill="url(#atmosphere)" />

        {/* Civilization markers */}
        {CIVS.map((c) => {
          const p = project(c.lon, c.lat);
          if (p.z < -0.05) return null; // behind the sphere
          const isSel = selected === c.id;
          const alpha = Math.max(0.35, p.z);
          return (
            <g key={c.id} style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); setSelected(c.id); }}>
              {isSel && (
                <circle cx={p.x} cy={p.y} r="10" fill="rgba(212, 178, 106, 0.18)" className="pulse-slow" />
              )}
              <circle
                cx={p.x} cy={p.y} r={isSel ? 4.5 : 3}
                fill={isSel ? "#F4E3B2" : "#D4B26A"}
                stroke="#0C0E13"
                strokeWidth="1"
                opacity={alpha}
              />
              {isSel && (
                <text
                  x={p.x + 8} y={p.y - 6}
                  fill="#F4EEE1"
                  fontSize="9"
                  fontFamily="Inter, sans-serif"
                  style={{ textShadow: "0 1px 3px rgba(0,0,0,0.9)" }}
                >
                  {c.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Detail card */}
      {sel && (
        <div className="absolute left-4 bottom-4 max-w-[280px] museum-card-elevated px-5 py-4 backdrop-blur-sm drift-in">
          <p className="eyebrow text-[9px]">{sel.region} · {sel.era}</p>
          <h4 className="serif-display text-2xl text-ivory mt-1.5">{sel.name}</h4>
          <p className="text-[13px] text-ivory-soft mt-2 leading-relaxed font-serif italic">{sel.hint}</p>
        </div>
      )}

      {/* Legend */}
      <div className="absolute right-3 top-3 text-[10px] font-mono uppercase tracking-[0.2em] text-ivory-soft/70 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Drag to rotate · click a beacon
      </div>
    </div>
  );
}

/**
 * Rough continent silhouettes as sequences of [lon, lat] points.
 * We project each point onto the current view; if the polygon is fully behind
 * the sphere we drop it. Purely stylistic — not a geographic map.
 */
type LngLat = [number, number];
const CONTINENT_BLOBS: LngLat[][] = [
  // Africa
  [[-15, 35], [10, 37], [30, 32], [40, 12], [42, -5], [35, -25], [20, -34], [10, -20], [0, -5], [-10, 8], [-17, 20]],
  // Europe
  [[-10, 45], [5, 50], [15, 55], [30, 58], [35, 50], [30, 44], [15, 42], [0, 43], [-9, 45]],
  // Asia
  [[35, 55], [60, 62], [90, 65], [120, 60], [140, 55], [145, 40], [130, 30], [110, 22], [95, 18], [80, 12], [72, 22], [55, 30], [45, 40], [35, 45]],
  // North America
  [[-160, 65], [-130, 60], [-100, 55], [-80, 50], [-70, 42], [-80, 30], [-95, 25], [-110, 30], [-125, 40], [-140, 55], [-160, 60]],
  // South America
  [[-80, 10], [-60, 5], [-45, -5], [-40, -20], [-55, -35], [-70, -45], [-75, -30], [-78, -10], [-80, 5]],
  // Oceania (Australia)
  [[115, -20], [135, -15], [150, -22], [148, -35], [130, -38], [115, -32], [113, -25]],
];

function ContinentBlob({
  points, rot, R, CX, CY,
}: { points: LngLat[]; rot: number; R: number; CX: number; CY: number }) {
  let visible = false;
  const path = points
    .map(([lon, lat]) => {
      const λ = ((lon + rot) * Math.PI) / 180;
      const φ = (lat * Math.PI) / 180;
      const z = Math.cos(φ) * Math.cos(λ);
      const x = CX + R * Math.cos(φ) * Math.sin(λ);
      const y = CY - R * Math.sin(φ);
      if (z > 0) visible = true;
      return { x, y, z };
    })
    .filter((p) => p.z > -0.15)
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  if (!visible || !path) return null;
  return <path d={`${path} Z`} />;
}
