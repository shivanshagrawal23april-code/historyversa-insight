import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

const search = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: search,
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const { session } = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/auth" });

  useEffect(() => {
    if (session) navigate({ to: redirect ?? "/simulate" });
  }, [session, navigate, redirect]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "up") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo:
              (import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
                import.meta.env.VITE_DEV_SUPABASE_REDIRECT_URL) ??
              `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        toast.success("Account created");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message.toLowerCase() : "";
      const userMessage = message.includes("invalid login credentials")
        ? "Invalid email or password"
        : message.includes("email not confirmed")
          ? "Please confirm your email before signing in"
          : message.includes("password") || message.includes("rate limit")
            ? (err instanceof Error ? err.message : "Authentication failed")
            : "Authentication failed. Please try again.";
      toast.error(userMessage);
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri:
        (import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
                import.meta.env.VITE_DEV_SUPABASE_REDIRECT_URL) ??
        `${window.location.origin}/auth/callback`,
    });
    if (result.error) {
      toast.error(result.error.message ?? "Google sign in failed");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-parchment relative">
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-40" />
      <div className="relative min-h-screen grid md:grid-cols-2">
        {/* left */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-ink text-parchment relative">
          <BrandMark />
          <div>
            <p className="eyebrow text-bronze">A note before you enter</p>
            <p className="mt-4 font-serif italic text-3xl leading-tight text-parchment">
              "The historian's task is not to embellish the past, but to make it speak plainly. The simulator's is to make its silences audible."
            </p>
            <div className="rule-ornament text-parchment/30 my-8" />
            <p className="text-sm text-parchment/70">Free during preview. No credit card. Cancel anytime.</p>
          </div>
          <div className="text-xs text-parchment/50 font-mono">MMXXVI · Vol. I</div>
        </div>
        {/* right */}
        <div className="flex items-center justify-center p-6 md:p-12">
          <div className="w-full max-w-sm">
            <div className="md:hidden mb-8"><BrandMark /></div>
            <p className="eyebrow">{mode === "in" ? "Sign in" : "Create your account"}</p>
            <h1 className="serif-display mt-2 text-4xl">{mode === "in" ? "Return to the laboratory." : "Begin your inquiry."}</h1>

            <button onClick={google} disabled={busy} className="mt-8 w-full flex items-center justify-center gap-2 border border-ink/20 bg-parchment hover:bg-parchment-2 px-4 py-2.5 text-sm rounded-sm transition">
              <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 my-6"><div className="h-px bg-ink/15 flex-1" /><span className="text-[11px] text-ink-muted font-mono uppercase tracking-wider">or</span><div className="h-px bg-ink/15 flex-1" /></div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "up" && (
                <div>
                  <label className="eyebrow block mb-1.5">Name</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-transparent border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
                </div>
              )}
              <div>
                <label className="eyebrow block mb-1.5">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-transparent border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
              </div>
              <div>
                <label className="eyebrow block mb-1.5">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full bg-transparent border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
              </div>
              <button type="submit" disabled={busy} className="w-full bg-ink text-parchment rounded-sm py-2.5 text-sm hover:bg-ink-2 transition disabled:opacity-50">
                {busy ? "Working…" : mode === "in" ? "Sign in" : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-sm text-ink-muted">
              {mode === "in" ? "New here? " : "Already have an account? "}
              <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-bronze-deep hover:text-ink underline underline-offset-2">
                {mode === "in" ? "Create an account" : "Sign in"}
              </button>
            </p>
            <p className="mt-10 text-xs text-ink-muted"><Link to="/" className="hover:text-ink">← Back to the entrance hall</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
