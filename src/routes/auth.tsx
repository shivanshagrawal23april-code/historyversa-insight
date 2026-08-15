import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/lib/auth";
import { getAuthReadiness, verifyAuthenticatedBackend } from "@/lib/auth.functions";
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
  const [verifying, setVerifying] = useState(false);
  const { session } = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/auth" });
  const authReadiness = useServerFn(getAuthReadiness);
  const verifyBackend = useServerFn(verifyAuthenticatedBackend);

  // A browser token alone is not enough. Before entering HistoryVerse, verify
  // that the same token is accepted by the server auth middleware AND Supabase RLS.
  useEffect(() => {
    if (!session) return;
    let cancelled = false;

    void (async () => {
      setVerifying(true);
      try {
        const check = await verifyBackend();
        if (!check.ok) throw new Error("Backend session verification failed");
        if (cancelled) return;
        toast.success("Secure session verified");
        await navigate({ to: redirect ?? "/simulate" });
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Secure session verification failed";
        toast.error(message);
        // Keep a broken/obsolete token from trapping the user in a redirect loop.
        await supabase.auth.signOut({ scope: "local" });
      } finally {
        if (!cancelled) setVerifying(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session, navigate, redirect, verifyBackend]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "up") {
        const destination = redirect?.startsWith("/") ? redirect : "/simulate";
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            // Return through /auth so the end-to-end backend check runs after confirmation.
            emailRedirectTo: new URL(`/auth?redirect=${encodeURIComponent(destination)}`, window.location.origin).toString(),
          },
        });
        if (error) throw error;

        if (data.session) {
          toast.success("Account created. Verifying your secure session…");
        } else {
          toast.success("Account created. Check your email to confirm your address, then sign in.");
          setMode("in");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.message("Credentials accepted. Verifying the secure backend session…");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    try {
      // Do not send users to a raw Supabase 400 page when the provider is absent.
      // This also makes provider configuration testable from the deployed app.
      const readiness = await authReadiness();
      if (!readiness.authReachable) {
        throw new Error("HistoryVerse could not reach Supabase Auth. Please try again.");
      }
      if (!readiness.googleEnabled) {
        throw new Error("Google sign-in is not enabled in the HistoryVerse Supabase project yet.");
      }

      const destination = redirect?.startsWith("/") ? redirect : "/simulate";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: new URL(`/auth?redirect=${encodeURIComponent(destination)}`, window.location.origin).toString(),
        },
      });
      if (error) throw error;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign in failed");
      setBusy(false);
    }
  }

  const disabled = busy || verifying;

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

            {verifying && (
              <div className="mt-6 border border-bronze/30 bg-parchment-2 px-3 py-2 text-xs text-ink-muted">
                Verifying Supabase Auth + protected data access…
              </div>
            )}

            <button onClick={google} disabled={disabled} className="mt-8 w-full flex items-center justify-center gap-2 border border-ink/20 bg-parchment hover:bg-parchment-2 px-4 py-2.5 text-sm rounded-sm transition disabled:opacity-50">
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
              <button type="submit" disabled={disabled} className="w-full bg-ink text-parchment rounded-sm py-2.5 text-sm hover:bg-ink-2 transition disabled:opacity-50">
                {verifying ? "Verifying…" : busy ? "Working…" : mode === "in" ? "Sign in" : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-sm text-ink-muted">
              {mode === "in" ? "New here? " : "Already have an account? "}
              <button disabled={disabled} onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-bronze-deep hover:text-ink underline underline-offset-2 disabled:opacity-50">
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
