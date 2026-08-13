import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  ssr: false,
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Completing sign in…");

  useEffect(() => {
    let active = true;

    const completeSignIn = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const errorDescription = params.get("error_description");

      if (errorDescription) {
        if (active) setMessage("Sign in was cancelled. Returning to login…");
        window.setTimeout(() => navigate({ to: "/auth" }), 900);
        return;
      }

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          console.error("[v0] Failed to exchange auth callback code", error);
          if (active) setMessage("We could not complete sign in. Returning to login…");
          window.setTimeout(() => navigate({ to: "/auth" }), 900);
          return;
        }
      }

      if (active) navigate({ to: "/simulate", replace: true });
    };

    void completeSignIn();
    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-parchment px-6">
      <p className="eyebrow">{message}</p>
    </main>
  );
}

export default AuthCallbackPage;
