import { createFileRoute } from "@tanstack/react-router";
import { Landmark } from "lucide-react";
import { ModeShell } from "@/components/ModeShell";

export const Route = createFileRoute("/_authenticated/civilizations")({
  head: () => ({ meta: [{ title: "Civilization Builder — HistoryVerse AI" }] }),
  component: () => (
    <ModeShell
      icon={Landmark}
      eyebrow="Civilization Builder"
      title={<>Assemble a civilization<br/><em className="text-bronze-deep">as it might have been.</em></>}
      blurb="Specify a geography, an era, and a founding condition. The simulator constructs an economy, a religion, a military doctrine, and a decline."
      examples={[
        "Build a maritime empire from the Deccan, 1500 CE",
        "A merchant republic in the Baltic, 1200–1600",
        "A steppe confederation that never converted to Islam",
        "An Andean civilization that developed the wheel",
      ]}
      ctaTo="/simulate"
    />
  ),
});
