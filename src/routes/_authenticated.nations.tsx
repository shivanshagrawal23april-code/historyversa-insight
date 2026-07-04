import { createFileRoute } from "@tanstack/react-router";
import { Globe2 } from "lucide-react";
import { ModeShell } from "@/components/ModeShell";

export const Route = createFileRoute("/_authenticated/nations")({
  head: () => ({ meta: [{ title: "Nation Simulator — HistoryVerse AI" }] }),
  component: () => (
    <ModeShell
      icon={Globe2}
      eyebrow="Nation Simulator"
      title={<>Model modern states<br/><em className="text-bronze-deep">under altered rules.</em></>}
      blurb="What if a constitution had different clauses? Different borders? A different economic doctrine? Trace the counterfactual through the modern century."
      examples={[
        "A USSR that adopted market reforms in 1965",
        "A unified Korea after 1953",
        "A UK that never left the European Union",
        "A partitioned Germany that reunified in 1953, not 1990",
      ]}
      ctaTo="/simulate"
    />
  ),
});
