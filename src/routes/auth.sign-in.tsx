import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { useAuth } from "@/lib/auth-context";
import { AuthShell, FieldLabel, TextField, PrimaryButton, AuthError } from "@/components/auth/AuthShell";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth/sign-in")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Sign in — HistoryVersa" }] }),
  component: SignInPage,
});

function SignInPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/auth/sign-in" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate({ to: redirect ?? "/overview" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your research workspace."
      footer={
        <>
          New to HistoryVersa?{" "}
          <Link to="/auth/sign-up" className="text-cream underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <AuthError error={error} />
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <FieldLabel>Work email</FieldLabel>
          <TextField
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <FieldLabel>Password</FieldLabel>
          <TextField
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="mt-2 text-right">
            <Link to="/auth/forgot-password" className="text-[12px] text-cream-dim hover:text-cream">
              Forgot password?
            </Link>
          </div>
        </div>
        <PrimaryButton disabled={submitting} type="submit">
          {submitting ? "Signing in…" : "Sign in"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
