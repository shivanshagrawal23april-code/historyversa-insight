import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Map, Clock3 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { PageHeader } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/overview")({
  head: () => ({ meta: [{ title: "Overview — HistoryVersa" }] }),
  component: OverviewPage,
});

function OverviewPage() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader
        eyebrow="Workspace"
        title={
          <>
            Welcome back, <span className="italic-serif text-primary font-normal">{user?.fullName?.split(" ")[0] || "researcher"}</span>.
          </>
        }
        subtitle="Start a new inquiry, explore an atlas, or return to prior research."
      />
      <div className="grid md:grid-cols-3 gap-4">
        <QuickCard
          to="/chat"
          icon={<Sparkles className="h-4 w-4 text-cream" />}
          eyebrow="Start"
          title="Ask the AI Historian"
          body="Open a new research session with the AI historian."
        />
        <QuickCard
          to="/map"
          icon={<Map className="h-4 w-4 text-cream" />}
          eyebrow="Explore"
          title="Open the atlas"
          body="Trace empires, migrations, and events across geography."
        />
        <QuickCard
          to="/timeline"
          icon={<Clock3 className="h-4 w-4 text-cream" />}
          eyebrow="Traverse"
          title="Move through eras"
          body="From prehistory to the modern era, filtered by discipline."
        />
      </div>
    </div>
  );
}

function QuickCard({
  to,
  icon,
  eyebrow,
  title,
  body,
}: {
  to: string;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-white/10 bg-surface-1 p-6 hover:border-white/20 hover:-translate-y-[2px] transition-all"
    >
      <div className="grid place-items-center h-9 w-9 rounded-xl border border-white/10 bg-white/[0.03]">
        {icon}
      </div>
      <div className="mt-5 text-[11px] uppercase tracking-[0.16em] text-cream-dim">{eyebrow}</div>
      <h3 className="mt-2 text-[17px] tracking-tight text-cream">{title}</h3>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-gray-400">{body}</p>
      <div className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] text-cream-dim group-hover:text-cream transition">
        Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
