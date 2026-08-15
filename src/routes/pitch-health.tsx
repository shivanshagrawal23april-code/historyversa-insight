import { createFileRoute } from "@tanstack/react-router";
import { getPitchAiHealth } from "@/lib/pitch-health.functions";

export const Route = createFileRoute("/pitch-health")({
  loader: () => getPitchAiHealth(),
  component: PitchHealth,
});

function PitchHealth() {
  const health = Route.useLoaderData();
  return (
    <main className="min-h-screen bg-ink text-parchment flex items-center justify-center p-8">
      <div className="max-w-3xl w-full border border-parchment/20 p-8">
        <p className="eyebrow text-bronze">HistoryVerse · Pitch diagnostics</p>
        <h1 className="serif-display text-5xl mt-4">{health.ok ? "SYSTEM READY" : "SYSTEM NOT READY"}</h1>
        <div className="mt-6 grid md:grid-cols-2 gap-4 font-mono text-sm">
          <div className="border border-parchment/15 p-4">
            <p className="text-parchment/60">AI</p>
            <p className="mt-2 text-lg">{health.ai.ok ? "READY" : "NOT READY"}</p>
            <p className="mt-1 text-parchment/60">{health.model} · {health.ai.reason}</p>
          </div>
          <div className="border border-parchment/15 p-4">
            <p className="text-parchment/60">Database</p>
            <p className="mt-2 text-lg">{health.databaseOk ? "READY" : "NOT READY"}</p>
            <p className="mt-1 text-parchment/60">{health.project} · {health.projectRef}</p>
          </div>
        </div>

        <div className="mt-6 border border-parchment/15 divide-y divide-parchment/10">
          {health.tables.map((item) => (
            <div key={item.table} className="grid grid-cols-[1fr_auto] gap-4 px-4 py-3 font-mono text-xs">
              <span>{item.table}</span>
              <span className={item.ok ? "text-parchment" : "text-bronze"}>
                {item.ok ? `OK ${item.status}` : `ERROR ${item.status} · ${item.reason}`}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm text-parchment/60">This page never exposes API credentials. It exists only for the Monday pitch validation and can be removed afterwards.</p>
      </div>
    </main>
  );
}
