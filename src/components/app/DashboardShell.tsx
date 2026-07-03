import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Compass,
  Sparkles,
  Map,
  Clock3,
  Landmark,
  Users,
  StickyNote,
  FolderOpen,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";

const NAV: Array<{ to: string; label: string; icon: typeof Compass }> = [
  { to: "/overview", label: "Overview", icon: Compass },
  { to: "/chat", label: "AI Historian", icon: Sparkles },
  { to: "/map", label: "Atlas", icon: Map },
  { to: "/timeline", label: "Timeline", icon: Clock3 },
  { to: "/civilizations", label: "Civilizations", icon: Landmark },
  { to: "/figures", label: "Figures", icon: Users },
  { to: "/notes", label: "Notes", icon: StickyNote },
  { to: "/collections", label: "Collections", icon: FolderOpen },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth/sign-in", replace: true });
  }

  return (
    <div className="min-h-screen bg-black text-cream flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex w-64 shrink-0 border-r border-white/5 flex-col">
        <div className="px-5 h-16 flex items-center border-b border-white/5">
          <Link to="/overview" className="flex items-center gap-2">
            <span className="grid place-items-center h-7 w-7 rounded-full border border-white/10 bg-white/[0.03]">
              <Landmark className="h-3.5 w-3.5 text-cream" />
            </span>
            <span className="text-cream text-sm tracking-tight font-bold">
              History<span className="italic-serif text-primary">Versa</span>
            </span>
          </Link>
        </div>
        <SidebarNav pathname={location.pathname} isAdmin={user?.role === "ADMIN"} />
        <SidebarFooter user={user} onSignOut={handleSignOut} />
      </aside>

      {/* Sidebar — mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-black border-r border-white/10 flex flex-col">
            <div className="px-5 h-16 flex items-center justify-between border-b border-white/5">
              <span className="text-cream text-sm tracking-tight font-bold">
                History<span className="italic-serif text-primary">Versa</span>
              </span>
              <button onClick={() => setMobileOpen(false)} className="text-cream-dim">
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarNav
              pathname={location.pathname}
              isAdmin={user?.role === "ADMIN"}
              onNav={() => setMobileOpen(false)}
            />
            <SidebarFooter user={user} onSignOut={handleSignOut} />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-white/5 flex items-center gap-3 px-4 md:px-6">
          <button
            className="md:hidden text-cream-dim"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <div className="text-[12px] text-cream-dim hidden sm:block">
            {user?.role === "ADMIN" ? "Admin workspace" : "Research workspace"}
          </div>
        </header>
        <main className="flex-1 min-w-0 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

function SidebarNav({
  pathname,
  isAdmin,
  onNav,
}: {
  pathname: string;
  isAdmin: boolean;
  onNav?: () => void;
}) {
  return (
    <nav className="flex-1 overflow-y-auto py-4 px-2">
      <ul className="space-y-0.5">
        {NAV.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            label={item.label}
            icon={<item.icon className="h-4 w-4" />}
            active={pathname === item.to || pathname.startsWith(item.to + "/")}
            onClick={onNav}
          />
        ))}
        {isAdmin && (
          <>
            <li className="pt-4 pb-2 px-3 text-[10px] uppercase tracking-[0.22em] text-gray-500">
              Admin
            </li>
            <NavItem
              to="/admin/demos"
              label="Demo requests"
              icon={<ShieldCheck className="h-4 w-4" />}
              active={pathname.startsWith("/admin/demos")}
              onClick={onNav}
            />
          </>
        )}
      </ul>
    </nav>
  );
}

function NavItem({
  to,
  label,
  icon,
  active,
  onClick,
}: {
  to: string;
  label: string;
  icon: ReactNode;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <li>
      <Link
        to={to}
        onClick={onClick}
        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] transition-colors ${
          active ? "bg-white/[0.06] text-cream" : "text-cream-dim hover:text-cream hover:bg-white/[0.03]"
        }`}
      >
        {icon}
        {label}
      </Link>
    </li>
  );
}

function SidebarFooter({
  user,
  onSignOut,
}: {
  user: { email: string; fullName: string } | null;
  onSignOut: () => void;
}) {
  return (
    <div className="border-t border-white/5 p-3">
      <div className="flex items-center gap-3 rounded-lg px-2 py-2">
        <div className="grid place-items-center h-8 w-8 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-cream">
          {(user?.fullName || user?.email || "?").slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] text-cream truncate">{user?.fullName || "Researcher"}</div>
          <div className="text-[11px] text-gray-500 truncate">{user?.email}</div>
        </div>
        <button
          onClick={onSignOut}
          aria-label="Sign out"
          className="text-cream-dim hover:text-cream"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
