import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, Suspense, lazy } from "react";
import { z } from "zod";
import { Map as MapIcon, Network, Plus, X, ExternalLink } from "lucide-react";
import { getAtlas, createEntity } from "@/lib/atlas.functions";
import { toast } from "sonner";

const ForceGraph2D = lazy(() => import("react-force-graph-2d"));

const atlasQuery = queryOptions({
  queryKey: ["atlas"],
  queryFn: () => getAtlas(),
  staleTime: 5 * 60_000,
});

const search = z.object({
  lens: z.enum(["graph", "map"]).default("graph"),
  entity: z.string().uuid().optional(),
  year: z.number().int().optional(),
});

export const Route = createFileRoute("/_authenticated/atlas")({
  head: () => ({ meta: [{ title: "Atlas & Knowledge Graph — HistoryVerse AI" }] }),
  validateSearch: search,
  loader: ({ context }) => context.queryClient.ensureQueryData(atlasQuery),
  component: AtlasPage,
});

const KIND_COLOR: Record<string, string> = {
  person: "#7A2E1F",
  polity: "#6B5325",
  event: "#3D2817",
  idea: "#8B6F3E",
  place: "#4A3D2B",
  artifact: "#A6382A",
};

function AtlasPage() {
  const { lens, entity: selectedId, year } = Route.useSearch();
  const navigate = useNavigate({ from: "/atlas" });
  const { data } = useSuspenseQuery(atlasQuery);
  const [addOpen, setAddOpen] = useState(false);

  const entityMap = useMemo(() => new Map(data.entities.map((e) => [e.id, e])), [data.entities]);
  const selected = selectedId ? entityMap.get(selectedId) : null;

  const set = (patch: Partial<{ lens: "graph" | "map"; entity?: string; year?: number }>) =>
    navigate({ search: (prev: z.infer<typeof search>) => ({ ...prev, ...patch }) });

  return (
    <div className="relative min-h-screen">
      {/* Header */}
      <div className="border-b border-ink/10 bg-parchment/80 backdrop-blur px-6 md:px-10 py-6 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow">Atlas & Knowledge Graph</p>
          <h1 className="serif-display mt-2 text-4xl md:text-5xl">
            The archive, <em className="text-bronze-deep">charted.</em>
          </h1>
          <p className="mt-2 text-ink-muted text-sm max-w-lg font-serif italic">
            {data.entities.length} entities · {data.edges.length} relations · {data.places.length} located in time and place.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex border border-ink/20 rounded-sm overflow-hidden">
            <button
              onClick={() => set({ lens: "graph" })}
              className={`px-3 py-2 text-sm flex items-center gap-2 ${lens === "graph" ? "bg-ink text-parchment" : "text-ink hover:bg-parchment-2"}`}
            ><Network className="h-3.5 w-3.5" /> Graph</button>
            <button
              onClick={() => set({ lens: "map" })}
              className={`px-3 py-2 text-sm flex items-center gap-2 border-l border-ink/20 ${lens === "map" ? "bg-ink text-parchment" : "text-ink hover:bg-parchment-2"}`}
            ><MapIcon className="h-3.5 w-3.5" /> Atlas</button>
          </div>
          <button
            onClick={() => setAddOpen(true)}
            className="px-3 py-2 text-sm border border-ink/20 rounded-sm hover:bg-parchment-2 flex items-center gap-1.5"
          ><Plus className="h-3.5 w-3.5" /> Entity</button>
        </div>
      </div>

      {/* Canvas + drawer */}
      <div className="grid" style={{ gridTemplateColumns: selected ? "1fr 380px" : "1fr" }}>
        <div className="relative h-[calc(100vh-140px)] bg-parchment-2/40">
          {lens === "graph" ? (
            <Suspense fallback={<CanvasLoading label="Weaving connections…" />}>
              <GraphLens
                nodes={data.entities}
                links={data.edges}
                selectedId={selectedId}
                onSelect={(id) => set({ entity: id })}
              />
            </Suspense>
          ) : (
            <MapLens
              places={data.places}
              entities={data.entities}
              year={year}
              onSelect={(id) => set({ entity: id })}
              onYearChange={(y) => set({ year: y })}
            />
          )}
        </div>
        {selected && (
          <EntityDrawer entity={selected} edges={data.edges} entities={entityMap} onClose={() => set({ entity: undefined })} />
        )}
      </div>

      {addOpen && <AddEntityDialog onClose={() => setAddOpen(false)} />}
    </div>
  );
}

function CanvasLoading({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <p className="text-ink-muted font-serif italic">{label}</p>
    </div>
  );
}

type Entity = { id: string; name: string; kind: string; era: string | null; region: string | null; brief: string | null };
type Edge = { id: string; source_id: string; target_id: string; relation: string; weight: number | null };

function GraphLens({ nodes, links, selectedId, onSelect }: {
  nodes: Entity[]; links: Edge[]; selectedId?: string; onSelect: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const graphData = useMemo(() => ({
    nodes: nodes.map((n) => ({ id: n.id, name: n.name, kind: n.kind, val: n.kind === "polity" ? 8 : n.kind === "event" ? 5 : 4 })),
    links: links.map((l) => ({ source: l.source_id, target: l.target_id, relation: l.relation, weight: l.weight ?? 0.5 })),
  }), [nodes, links]);

  return (
    <div ref={ref} className="absolute inset-0">
      <ForceGraph2D
        graphData={graphData}
        width={size.w}
        height={size.h}
        backgroundColor="rgba(237, 228, 208, 0.4)"
        nodeLabel={(n) => (n as { name: string }).name}
        nodeCanvasObject={(node, ctx, scale) => {
          const n = node as { x: number; y: number; name: string; kind: string; id: string };
          const r = (selectedId === n.id ? 7 : 5) / Math.max(1, scale * 0.5);
          ctx.beginPath();
          ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
          ctx.fillStyle = KIND_COLOR[n.kind] ?? "#6B5325";
          ctx.fill();
          if (selectedId === n.id) {
            ctx.strokeStyle = "#1A1611";
            ctx.lineWidth = 1.5 / scale;
            ctx.stroke();
          }
          if (scale > 1.2) {
            ctx.fillStyle = "#1A1611";
            ctx.font = `${11 / scale}px Cormorant Garamond, serif`;
            ctx.textAlign = "center";
            ctx.fillText(n.name, n.x, n.y + r + 10 / scale);
          }
        }}
        linkColor={() => "rgba(139, 111, 62, 0.5)"}
        linkWidth={(l) => 0.4 + ((l as { weight: number }).weight ?? 0.5) * 1.5}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.004}
        linkDirectionalParticleColor={() => "rgba(107, 83, 37, 0.7)"}
        onNodeClick={(n) => onSelect((n as { id: string }).id)}
        cooldownTicks={100}
      />
    </div>
  );
}

type Place = { entity_id: string; lat: number; lng: number; date_start: number | null; date_end: number | null };

function MapLens({ places, entities, year, onSelect, onYearChange }: {
  places: Place[]; entities: Entity[]; year?: number; onSelect: (id: string) => void; onYearChange: (y: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<{ remove: () => void } | null>(null);
  const entMap = useMemo(() => new Map(entities.map((e) => [e.id, e])), [entities]);

  const activePlaces = useMemo(() => {
    if (year == null) return places;
    return places.filter((p) => (p.date_start ?? -9999) <= year && (p.date_end ?? 9999) >= year);
  }, [places, year]);

  useEffect(() => {
    let disposed = false;
    (async () => {
      const [{ default: maplibregl }] = await Promise.all([
        import("maplibre-gl"),
        import("maplibre-gl/dist/maplibre-gl.css"),
      ]);
      if (disposed || !ref.current) return;
      const map = new maplibregl.Map({
        container: ref.current,
        style: {
          version: 8,
          sources: {
            raster: {
              type: "raster",
              tiles: ["https://tiles.stadiamaps.com/tiles/stamen_toner_lite/{z}/{x}/{y}.png"],
              tileSize: 256,
              attribution: "© Stadia Maps © Stamen © OpenMapTiles © OpenStreetMap",
            },
          },
          layers: [{ id: "raster", type: "raster", source: "raster" }],
        },
        center: [20, 30],
        zoom: 1.8,
      });
      mapRef.current = map as unknown as { remove: () => void };

      map.on("load", () => {
        for (const p of activePlaces) {
          const ent = entMap.get(p.entity_id);
          if (!ent) continue;
          const el = document.createElement("button");
          el.style.cssText = `width:14px;height:14px;border-radius:50%;background:${KIND_COLOR[ent.kind] ?? "#6B5325"};border:1.5px solid #1A1611;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.3);`;
          el.title = ent.name;
          el.onclick = () => onSelect(p.entity_id);
          new maplibregl.Marker({ element: el }).setLngLat([Number(p.lng), Number(p.lat)]).addTo(map);
        }
      });
    })();
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlaces, entMap]);

  return (
    <div className="absolute inset-0">
      <div ref={ref} className="absolute inset-0" />
      <div className="absolute bottom-6 left-6 right-6 md:left-1/2 md:-translate-x-1/2 md:right-auto md:w-[520px] bg-parchment/95 backdrop-blur border border-ink/20 rounded-sm p-4 z-10">
        <div className="flex items-center justify-between mb-2">
          <p className="eyebrow">Year</p>
          <p className="font-mono text-sm text-ink">{year ?? "All eras"}</p>
        </div>
        <input
          type="range" min={-500} max={2050} step={10}
          value={year ?? 1500}
          onChange={(e) => onYearChange(Number(e.target.value))}
          className="w-full accent-bronze-deep"
        />
        <div className="flex justify-between text-[10px] font-mono text-ink-muted mt-1">
          <span>500 BCE</span><span>1000</span><span>2050</span>
        </div>
      </div>
    </div>
  );
}

function EntityDrawer({ entity, edges, entities, onClose }: {
  entity: Entity; edges: Edge[]; entities: Map<string, Entity>; onClose: () => void;
}) {
  const related = useMemo(() => {
    const out: Array<{ other: Entity; relation: string; dir: "→" | "←" }> = [];
    for (const e of edges) {
      if (e.source_id === entity.id) {
        const other = entities.get(e.target_id);
        if (other) out.push({ other, relation: e.relation, dir: "→" });
      } else if (e.target_id === entity.id) {
        const other = entities.get(e.source_id);
        if (other) out.push({ other, relation: e.relation, dir: "←" });
      }
    }
    return out;
  }, [edges, entity.id, entities]);

  return (
    <aside className="border-l border-ink/10 bg-parchment overflow-y-auto h-[calc(100vh-140px)]">
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{entity.kind}</p>
            <h2 className="serif-display text-3xl mt-1">{entity.name}</h2>
            <p className="text-[11px] font-mono text-ink-muted mt-1">
              {[entity.era, entity.region].filter(Boolean).join(" · ")}
            </p>
          </div>
          <button onClick={onClose} className="text-ink-muted hover:text-ink"><X className="h-4 w-4" /></button>
        </div>

        {entity.brief && (
          <p className="mt-5 text-sm leading-relaxed text-ink-soft font-serif">{entity.brief}</p>
        )}

        {related.length > 0 && (
          <>
            <div className="rule-ornament text-ink/20 my-6" />
            <p className="eyebrow mb-3">Related</p>
            <ul className="space-y-2">
              {related.slice(0, 12).map(({ other, relation, dir }, i) => (
                <li key={i} className="text-sm">
                  <span className="font-mono text-[10px] text-bronze-deep mr-2">{dir}</span>
                  <span className="italic text-ink-muted">{relation}</span>{" "}
                  <span className="text-ink">{other.name}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="rule-ornament text-ink/20 my-6" />
        <a
          href={`/explore?subject=${encodeURIComponent(entity.name)}`}
          className="inline-flex items-center gap-1.5 text-sm text-bronze-deep hover:text-ink"
        >Consult the archive on {entity.name} <ExternalLink className="h-3 w-3" /></a>
      </div>
    </aside>
  );
}

function AddEntityDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"person" | "polity" | "event" | "idea" | "place" | "artifact">("polity");
  const [brief, setBrief] = useState("");
  const [era, setEra] = useState("");
  const [region, setRegion] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: (d: Parameters<typeof createEntity>[0]) => createEntity(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["atlas"] }); toast.success("Entity added"); onClose(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 bg-ink/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-parchment border border-ink/20 rounded-sm w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">Add to the archive</p>
        <h3 className="serif-display text-2xl mt-1 mb-5">New entity</h3>
        <form onSubmit={(e) => {
          e.preventDefault();
          mut.mutate({ data: {
            name, kind, brief: brief || undefined, era: era || undefined, region: region || undefined,
            lat: lat ? Number(lat) : undefined, lng: lng ? Number(lng) : undefined,
          } });
        }} className="space-y-3">
          <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent focus:outline-none focus:border-bronze" />
          <div className="grid grid-cols-2 gap-3">
            <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent">
              {["polity", "person", "event", "idea", "place", "artifact"].map((k) => <option key={k}>{k}</option>)}
            </select>
            <input placeholder="Era" value={era} onChange={(e) => setEra(e.target.value)} className="border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
          </div>
          <input placeholder="Region" value={region} onChange={(e) => setRegion(e.target.value)} className="w-full border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
          <textarea placeholder="Brief" value={brief} onChange={(e) => setBrief(e.target.value)} rows={3} className="w-full border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent font-serif" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} className="border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
            <input placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} className="border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-ink/20 rounded-sm py-2 text-sm hover:bg-parchment-2">Cancel</button>
            <button type="submit" disabled={mut.isPending} className="flex-1 bg-ink text-parchment rounded-sm py-2 text-sm hover:bg-ink-2 disabled:opacity-50">
              {mut.isPending ? "Adding…" : "Add entity"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
