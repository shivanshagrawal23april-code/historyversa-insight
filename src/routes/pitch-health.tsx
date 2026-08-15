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
      <div className="max-w-xl w-full border border-parchment/20 p-8">
        <p className="eyebrow text-bronze">HistoryVerse · Pitch diagnostics</p>
        <h1 className="serif-display text-5xl mt-4">{health.ok ? "AI READY" : "AI NOT READY"}</h1>
        <p className="mt-5 font-mono text-sm text-parchment/70">Model: {health.model}</p>
        <p className="mt-2 font-mono text-sm text-parchment/70">Status: {health.reason}</p>
        <p className="mt-8 text-sm text-parchment/60">This page never exposes API credentials. Remove it after the pitch.</p>
      </div>
    </main>
  );
}
