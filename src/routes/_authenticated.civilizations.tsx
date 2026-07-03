import { createFileRoute, Link } from "@tanstack/react-router";
import { Landmark, Sparkles } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/civilizations")({
  head: () => ({ meta: [{ title: "Civilizations — HistoryVersa" }] }),
  component: () => (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader eyebrow="Civilizations" title="Empires, dynasties, and cultures" />
      <EmptyState
        icon={<Landmark className="h-5 w-5 text-cream" />}
        title="Ask about any civilization"
        body="HistoryVersa assembles civilization briefings on demand — economy, religion, military, architecture, and decline — through the AI Historian."
        action={
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-black text-[13.5px] font-semibold px-5 py-2.5 hover:bg-white transition"
          >
            <Sparkles className="h-3.5 w-3.5" /> Open the historian
          </Link>
        }
      />
    </div>
  ),
});
