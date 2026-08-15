import { createFileRoute } from "@tanstack/react-router";
import { PitchSimulator } from "@/components/PitchSimulator";

export const Route = createFileRoute("/_authenticated/simulate")({
  head: () => ({ meta: [{ title: "Alternate History Simulator — HistoryVerse AI" }] }),
  component: PitchSimulator,
});
