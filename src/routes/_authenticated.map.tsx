import { createFileRoute, Link } from "@tanstack/react-router";
import { Map, Sparkles } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/map")({
  head: () => ({ meta: [{ title: "Atlas — HistoryVersa" }] }),
  component: MapPage,
});

function MapPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader
        eyebrow="Atlas"
        title="Interactive world map"
        subtitle="Overlay empires, trade routes, and migrations. Layered cartography is in active development."
      />
      <EmptyState
        icon={<Map className="h-5 w-5 text-cream" />}
        title="Atlas is arriving soon"
        body="In the meantime, ask the AI Historian to describe any region across any era — with visual context and connected entities."
        action={
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-black text-[13.5px] font-semibold px-5 py-2.5 hover:bg-white transition"
          >
            <Sparkles className="h-3.5 w-3.5" /> Ask the historian
          </Link>
        }
      />
    </div>
  );
}
