import { createFileRoute } from "@tanstack/react-router";
import { FolderOpen } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/collections")({
  head: () => ({ meta: [{ title: "Collections — HistoryVersa" }] }),
  component: () => (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader eyebrow="Research" title="Collections" subtitle="Curated bundles of topics, figures, and sessions." />
      <EmptyState
        icon={<FolderOpen className="h-5 w-5 text-cream" />}
        title="Collections are arriving soon"
        body="Group your inquiries into named collections you can revisit and share. Coming in the next release."
      />
    </div>
  ),
});
