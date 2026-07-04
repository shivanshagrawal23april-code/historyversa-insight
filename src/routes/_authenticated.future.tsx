import { createFileRoute } from "@tanstack/react-router";
import { Telescope } from "lucide-react";
import { ModeShell } from "@/components/ModeShell";

export const Route = createFileRoute("/_authenticated/future")({
  head: () => ({ meta: [{ title: "Future Projection — HistoryVerse AI" }] }),
  component: () => (
    <ModeShell
      icon={Telescope}
      eyebrow="Future Projection"
      title={<>Project the coming century<br/><em className="text-bronze-deep">from historical priors.</em></>}
      blurb="Extend the record forward. Historical structure — demography, resources, institutions, technology — meets current trends to yield 25 to 100 year projections."
      examples={[
        "Post-hydrocarbon geopolitics of the Gulf",
        "Demographic futures of East Asia, 2025–2100",
        "The next 50 years of AI regulation",
        "Africa's urbanization, decade by decade to 2075",
      ]}
    />
  ),
});
