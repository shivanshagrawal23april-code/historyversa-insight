import { createFileRoute } from "@tanstack/react-router";
import { ChatInterface } from "./_authenticated.explore";

export const Route = createFileRoute("/_authenticated/figures")({
  head: () => ({ meta: [{ title: "Figure Interviews — HistoryVerse AI" }] }),
  component: () => (
    <ChatInterface
      mode="figure"
      title="Figure Interviews"
      eyebrow="Converse with the past"
      subtitlePlaceholder="Enter a name above, then ask your question…"
      subjectField={{ label: "Figure", placeholder: "e.g. Napoleon, Ashoka, Curie, Ibn Khaldun" }}
    />
  ),
});
