import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock3, Sparkles } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/timeline")({
  head: () => ({ meta: [{ title: "Timeline — HistoryVersa" }] }),
  component: () => (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader eyebrow="Timeline" title="Chronology explorer" />
      <EmptyState
        icon={<Clock3 className="h-5 w-5 text-cream" />}
        title="Timeline explorer is arriving soon"
        body="The interactive era-by-era timeline is in active development. Meanwhile, use the AI Historian to assemble chronologies on demand."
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
