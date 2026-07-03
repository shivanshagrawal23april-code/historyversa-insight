import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { DashboardShell } from "@/components/app/DashboardShell";
import { getAccessToken } from "@/lib/api";

export const Route = createFileRoute("/_authenticated")({
  // SSR-safe: only enforce redirect on client (token lives in localStorage).
  beforeLoad: () => {
    if (typeof window !== "undefined" && !getAccessToken()) {
      throw redirect({ to: "/auth/sign-in" });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated && typeof window !== "undefined") {
      window.location.replace("/auth/sign-in");
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-black text-cream-dim text-sm">
        Loading workspace…
      </div>
    );
  }
  if (!isAuthenticated) return null;

  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
