import { useEffect, useRef, useState } from "react";

/**
 * KnowledgeGraph — a small, elegant force-simulation of history's
 * interconnections, drawn in SVG. People / Events / Places / Ideas as nodes,
 * relationships as animated edges. Purely for the landing page demonstration.
 */

type NodeKind = "person" | "event" | "place" | "idea";

type Node = {
  id: string;
  label: string;
  kind: NodeKind;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  fixed?: boolean;
};

type Edge = { a: string; b: string; kind: string };

const NODES: Node[] = [
  { id: "napoleon", label: "Napoleon",       kind: "person", x: 250, y: 180 },
  { id: "waterloo", label: "Waterloo",       kind: "event",  x: 380, y: 130 },
  { id: "france",   label: "France",         kind: "place",  x: 160, y: 90  },
  { id: "revolution",label:"French Revolution", kind: "event", x: 100, y: 190 },
  { id: "enlightenment", label: "Enlightenment", kind: "idea", x: 40, y: 100 },
  { id: "rousseau", label: "Rousseau",       kind: "person", x: 60, y: 250 },
  { id: "code",     label: "Napoleonic Code", kind: "idea", x: 300, y: 300 },
  { id: "russia",   label: "Russia",         kind: "place",  x: 480, y: 250 },
  { id: "1812",     label: "1812 Campaign",  kind: "event",  x: 430, y: 320 },
  { id: "wellington", label: "Wellington",   kind: "person", x: 500, y: 120 },
];

const EDGES: Edge[] = [
  { a: "napoleon", b: "waterloo", kind: "defeated at" },
  { a: "napoleon", b: "france",   kind: "ruled" },
  { a: "napoleon", b: "revolution", kind: "emerged from" },
  { a: "revolution", b: "france", kind: "took place in" },
  { a: "revolution", b: "enlightenment", kind: "influenced by" },
  { a: "enlightenment", b: "rousseau", kind: "shaped by" },
  { a: "napoleon", b: "code", kind: "authored" },
  { a: "napoleon", b: "1812", kind: "led" },
  { a: "1812", b: "russia", kind: "invaded" },
  { a: "waterloo", b: "wellington", kind: "won by" },
  { a: "1812", b: "waterloo", kind: "led to" },
];

const kindColor: Record<NodeKind, { fill: string; stroke: string }> = {
  person: { fill: "#D4B26A", stroke: "#F4E3B2" },
  event:  { fill: "#9B3B2C", stroke: "#C7574A" },
  place:  { fill: "#6B9E9A", stroke: "#9DCECA" },
  idea:   { fill: "#7CA7D9", stroke: "#B0CEED" },
};

export function KnowledgeGraph() {
  const [nodes, setNodes] = useState<Node[]>(() => NODES.map((n) => ({ ...n, vx: 0, vy: 0 })));
  const [hovered, setHovered] = useState<string | null>("napoleon");
  const rafRef = useRef<number | undefined>(undefined);

  // Tiny force simulation — repulsion + spring edges + bounds.
  useEffect(() => {
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - last) / 16;
      last = now;
      setNodes((prev) => {
        const arr = prev.map((n) => ({ ...n }));
        // Repulsion
        for (let i = 0; i < arr.length; i++) {
          for (let j = i + 1; j < arr.length; j++) {
            const dx = arr[j].x - arr[i].x;
            const dy = arr[j].y - arr[i].y;
            const d2 = dx * dx + dy * dy + 0.01;
            const f = 900 / d2;
            const fx = (dx / Math.sqrt(d2)) * f;
            const fy = (dy / Math.sqrt(d2)) * f;
            arr[i].vx! -= fx * dt * 0.02;
            arr[i].vy! -= fy * dt * 0.02;
            arr[j].vx! += fx * dt * 0.02;
            arr[j].vy! += fy * dt * 0.02;
          }
        }
        // Springs
        for (const e of EDGES) {
          const a = arr.find((n) => n.id === e.a)!;
          const b = arr.find((n) => n.id === e.b)!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
          const target = 130;
          const f = (d - target) * 0.003;
          a.vx! += (dx / d) * f * dt;
          a.vy! += (dy / d) * f * dt;
          b.vx! -= (dx / d) * f * dt;
          b.vy! -= (dy / d) * f * dt;
        }
        // Integrate + damp + bounds
        for (const n of arr) {
          n.vx! *= 0.90;
          n.vy! *= 0.90;
          n.x += n.vx! * dt;
          n.y += n.vy! * dt;
          n.x = Math.max(30, Math.min(570, n.x));
          n.y = Math.max(25, Math.min(345, n.y));
        }
        return arr;
      });
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);

  const nodeById = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="relative w-full aspect-[3/2] museum-card overflow-hidden">
      <svg viewBox="0 0 600 370" className="w-full h-full">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="rgba(244, 238, 225, 0.35)" />
          </marker>
          {Object.entries(kindColor).map(([k, c]) => (
            <radialGradient key={k} id={`node-${k}`} cx="35%" cy="30%">
              <stop offset="0%" stopColor={c.stroke} />
              <stop offset="100%" stopColor={c.fill} />
            </radialGradient>
          ))}
        </defs>

        {/* Faint grid */}
        <g stroke="rgba(244, 238, 225, 0.03)" strokeWidth="0.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="370" />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 50} x2="600" y2={i * 50} />
          ))}
        </g>

        {/* Edges */}
        {EDGES.map((e, i) => {
          const a = nodeById(e.a);
          const b = nodeById(e.b);
          const isHot = hovered === e.a || hovered === e.b;
          return (
            <g key={i}>
              <line
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={isHot ? "rgba(212, 178, 106, 0.55)" : "rgba(244, 238, 225, 0.14)"}
                strokeWidth={isHot ? 1.2 : 0.7}
                markerEnd="url(#arrow)"
              />
              {isHot && (
                <text
                  x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 3}
                  fontSize="8" fill="#D4B26A" fontFamily="Inter, sans-serif"
                  textAnchor="middle"
                  style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}
                >
                  {e.kind}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((n) => {
          const c = kindColor[n.kind];
          const isHot = hovered === n.id;
          return (
            <g
              key={n.id}
              onMouseEnter={() => setHovered(n.id)}
              onFocus={() => setHovered(n.id)}
              style={{ cursor: "pointer" }}
              tabIndex={0}
            >
              {isHot && <circle cx={n.x} cy={n.y} r="18" fill={c.fill} opacity="0.15" className="pulse-slow" />}
              <circle
                cx={n.x} cy={n.y}
                r={isHot ? 8 : 6}
                fill={`url(#node-${n.kind})`}
                stroke={isHot ? c.stroke : "rgba(8,9,12,0.7)"}
                strokeWidth={isHot ? 1.5 : 1}
              />
              <text
                x={n.x} y={n.y - 14}
                fontSize="10"
                fontFamily="Inter, sans-serif"
                fill={isHot ? "#F4EEE1" : "rgba(244, 238, 225, 0.7)"}
                textAnchor="middle"
                style={{ textShadow: "0 1px 3px rgba(0,0,0,0.9)" }}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute top-3 left-3 flex gap-3 text-[9px] font-mono uppercase tracking-widest text-ivory-soft/70">
        {(Object.keys(kindColor) as NodeKind[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: kindColor[k].fill }} />
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}
