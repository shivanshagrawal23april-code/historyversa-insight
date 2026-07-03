import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { apiFetch } from "@/lib/api";
import { PageHeader, EmptyState } from "@/components/app/EmptyState";
import { ShieldCheck } from "lucide-react";

interface DemoRequest {
  id: string;
  fullName: string;
  workEmail: string;
  organization: string;
  role: string;
  region: string;
  researchInterest: string;
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";
  createdAt: string;
}

export const Route = createFileRoute("/_authenticated/admin/demos")({
  head: () => ({ meta: [{ title: "Demo requests — HistoryVersa" }] }),
  component: AdminDemos,
});

function AdminDemos() {
  const { user } = useAuth();
  const [items, setItems] = useState<DemoRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== "ADMIN") return;
    apiFetch<{ items: DemoRequest[] }>("/api/demo-requests/admin")
      .then((r) => setItems(r.items))
      .catch((e) => setError((e as Error).message));
  }, [user]);

  if (user && user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14">
        <EmptyState
          icon={<ShieldCheck className="h-5 w-5 text-cream" />}
          title="Admin only"
          body="You don't have access to this workspace."
        />
      </div>
    );
  }

  async function updateStatus(id: string, status: DemoRequest["status"]) {
    const updated = await apiFetch<DemoRequest>(`/api/demo-requests/admin/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setItems((prev) => prev?.map((i) => (i.id === id ? updated : i)) ?? null);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
      <PageHeader
        eyebrow="Admin"
        title="Demo requests"
        subtitle="Qualified researchers, institutions, and educators requesting a walkthrough."
      />
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-cream mb-6">
          {error}
        </div>
      )}
      {!items ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-5 w-5 text-cream" />}
          title="No demo requests yet"
          body="New requests will appear here as they come in."
        />
      ) : (
        <div className="rounded-2xl border border-white/10 bg-surface-1 overflow-hidden">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-white/[0.03] text-[11px] uppercase tracking-[0.14em] text-cream-dim">
              <tr>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Interest</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Received</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id} className="border-t border-white/5 align-top">
                  <td className="px-4 py-4">
                    <div className="text-cream">{d.fullName}</div>
                    <div className="text-[12px] text-gray-500">{d.workEmail}</div>
                    <div className="text-[12px] text-gray-500">{d.role} · {d.region}</div>
                  </td>
                  <td className="px-4 py-4 text-cream-dim">{d.organization}</td>
                  <td className="px-4 py-4 text-cream-dim max-w-sm">
                    <p className="line-clamp-3">{d.researchInterest}</p>
                  </td>
                  <td className="px-4 py-4">
                    <select
                      value={d.status}
                      onChange={(e) => void updateStatus(d.id, e.target.value as DemoRequest["status"])}
                      className="rounded-md border border-white/10 bg-black/40 text-cream text-[12.5px] px-2 py-1.5"
                    >
                      <option value="NEW">New</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="QUALIFIED">Qualified</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-4 text-[12px] text-gray-500">
                    {new Date(d.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
