import { createFileRoute } from "@tanstack/react-router";
import { StickyNote } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/notes")({
  head: () => ({ meta: [{ title: "Notes — HistoryVersa" }] }),
  component: () => (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader eyebrow="Research" title="Notes" subtitle="Your working notebook, per topic or session." />
      <EmptyState
        icon={<StickyNote className="h-5 w-5 text-cream" />}
        title="Research notes are arriving soon"
        body="Draft, tag, and link notes back to chat sessions and entities. Coming in the next release."
      />
    </div>
  ),
});
