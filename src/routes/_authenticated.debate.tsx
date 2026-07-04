import { createFileRoute } from "@tanstack/react-router";
import { ChatInterface } from "./_authenticated.explore";

export const Route = createFileRoute("/_authenticated/debate")({
  head: () => ({ meta: [{ title: "Historiographical Debate — HistoryVerse AI" }] }),
  component: () => (
    <ChatInterface
      mode="debate"
      title="Historiographical Debate"
      eyebrow="Where scholars disagree"
      subtitlePlaceholder="Name a question. Hear the schools argue it out…"
      subjectField={{ label: "Topic", placeholder: "e.g. The causes of Rome's fall" }}
    />
  ),
});
