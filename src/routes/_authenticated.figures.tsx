import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, Sparkles } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/figures")({
  head: () => ({ meta: [{ title: "Figures — HistoryVersa" }] }),
  component: () => (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader eyebrow="Figures" title="Rulers, thinkers, generals, artisans" />
      <EmptyState
        icon={<Users className="h-5 w-5 text-cream" />}
        title="Explore any historical figure"
        body="Ask the AI Historian for connected profiles — mentors, rivals, contemporaries, and the events that shaped their era."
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
  ),
});
