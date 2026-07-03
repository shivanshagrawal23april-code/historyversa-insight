import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { AuthShell, FieldLabel, TextField, PrimaryButton, AuthError } from "@/components/auth/AuthShell";

export const Route = createFileRoute("/auth/sign-up")({
  head: () => ({ meta: [{ title: "Create account — HistoryVersa" }] }),
  component: SignUpPage,
});

function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("validation_error");
      return;
    }
    setSubmitting(true);
    try {
      await signUp(email, password, fullName);
      navigate({ to: "/overview" });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start exploring history at research depth."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/auth/sign-in" className="text-cream underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <AuthError error={error} />
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <FieldLabel>Full name</FieldLabel>
          <TextField required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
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
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="mt-2 text-[11px] text-gray-500">At least 8 characters.</p>
        </div>
        <PrimaryButton disabled={submitting} type="submit">
          {submitting ? "Creating account…" : "Create account"}
        </PrimaryButton>
      </form>
    </AuthShell>
  );
}
