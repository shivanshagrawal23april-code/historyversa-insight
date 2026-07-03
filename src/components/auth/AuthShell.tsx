import { Link } from "@tanstack/react-router";
import { Landmark } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-black text-cream flex items-center justify-center px-4 py-16 overflow-hidden">
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full blur-[140px] opacity-[0.14]"
          style={{ background: "radial-gradient(closest-side, #DEDBC8, transparent)" }}
        />
        <div className="absolute inset-0 noise-overlay" />
      </div>
      <div className="relative w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 mb-8">
          <span className="grid place-items-center h-7 w-7 rounded-full border border-white/10 bg-white/[0.03]">
            <Landmark className="h-3.5 w-3.5 text-cream" />
          </span>
          <span className="text-cream text-sm tracking-tight font-bold">
            History<span className="italic-serif text-primary">Versa</span>
          </span>
        </Link>
        <div className="rounded-3xl border border-white/10 bg-surface-1 p-8 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
          <h1 className="text-[26px] tracking-tight font-extrabold text-cream">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-gray-400">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-sm text-cream-dim">{footer}</div>}
      </div>
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="block text-[12px] uppercase tracking-[0.14em] text-cream-dim mb-2">{children}</label>;
}

export function TextField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-cream text-[14px] outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition ${props.className ?? ""}`}
    />
  );
}

export function PrimaryButton({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`w-full rounded-full bg-primary text-black text-[14px] font-semibold px-5 py-3 hover:bg-white transition-colors disabled:opacity-60 disabled:pointer-events-none ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function AuthError({ error }: { error: string | null }) {
  if (!error) return null;
  const map: Record<string, string> = {
    invalid_credentials: "Email or password is incorrect.",
    email_taken: "An account with this email already exists.",
    invalid_or_expired: "This link is invalid or has expired.",
    validation_error: "Please check the form and try again.",
  };
  return (
    <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-cream">
      {map[error] ?? "Something went wrong. Please try again."}
    </div>
  );
}
