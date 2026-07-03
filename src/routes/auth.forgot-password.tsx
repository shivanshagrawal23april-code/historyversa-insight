import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { AuthShell, FieldLabel, TextField, PrimaryButton, AuthError } from "@/components/auth/AuthShell";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — HistoryVersa" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        auth: false,
      });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll send a link to your inbox."
      footer={
        <Link to="/auth/sign-in" className="text-cream underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <p className="text-sm text-cream-dim">
          If an account exists for <span className="text-cream">{email}</span>, a reset link is on its way.
          Check your inbox in the next few minutes.
        </p>
      ) : (
        <>
          <AuthError error={error} />
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <FieldLabel>Work email</FieldLabel>
              <TextField
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <PrimaryButton disabled={submitting} type="submit">
              {submitting ? "Sending…" : "Send reset link"}
            </PrimaryButton>
          </form>
        </>
      )}
    </AuthShell>
  );
}
