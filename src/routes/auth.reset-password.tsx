import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { AuthShell, FieldLabel, TextField, PrimaryButton, AuthError } from "@/components/auth/AuthShell";

const searchSchema = z.object({ token: z.string().optional() });

export const Route = createFileRoute("/auth/reset-password")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Set new password — HistoryVersa" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { token } = useSearch({ from: "/auth/reset-password" });
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("invalid_or_expired");
      return;
    }
    if (password.length < 8) {
      setError("validation_error");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
        auth: false,
      });
      navigate({ to: "/auth/sign-in" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Set a new password"
      footer={
        <Link to="/auth/sign-in" className="text-cream underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <AuthError error={error} />
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <FieldLabel>New password</FieldLabel>
          <TextField
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <PrimaryButton disabled={submitting} type="submit">
          {submitting ? "Updating…" : "Update password"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
