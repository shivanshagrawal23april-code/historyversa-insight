import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { ModeShell } from "@/components/ModeShell";

export const Route = createFileRoute("/_authenticated/timeline")({
  head: () => ({ meta: [{ title: "Timeline Explorer — HistoryVerse AI" }] }),
  component: () => (
    <ModeShell
      icon={Clock}
      eyebrow="Timeline Explorer"
      title={<>Trace any era<br/><em className="text-bronze-deep">across the centuries.</em></>}
      blurb="Construct a chronology for any theme, region, or civilization — event-by-event, with the connective tissue between them."
      examples={[
        "Global epidemics, 1300–1920",
        "The rise and fall of the Achaemenid Empire",
        "Milestones of astronomy, 1500–1900",
        "Decolonization in Africa, 1945–1994",
        "The Islamic Golden Age, month by month is too fine — decade by decade",
      ]}
    />
  ),
});
