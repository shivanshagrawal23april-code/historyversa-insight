import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import { PageHeader } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — HistoryVersa" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 md:py-14">
      <PageHeader eyebrow="Account" title="Settings" />
      <div className="rounded-2xl border border-white/10 bg-surface-1 p-6 md:p-8 space-y-5">
        <Row label="Full name" value={user?.fullName || "—"} />
        <Row label="Email" value={user?.email || "—"} />
        <Row label="Role" value={user?.role || "—"} />
      </div>
      <p className="mt-6 text-[12px] text-gray-500">
        Profile editing (organization, region, avatar, preferred language) ships in the next release.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-white/5 pb-4 last:border-0 last:pb-0">
      <span className="text-[11px] uppercase tracking-[0.14em] text-cream-dim">{label}</span>
      <span className="text-[14px] text-cream">{value}</span>
    </div>
  );
}
