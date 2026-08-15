import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const FALLBACK_SUPABASE_URL = "https://qfmmbzzvucvewpcmgesv.supabase.co";
const FALLBACK_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2";

function publicSupabaseConfig() {
  const url = process.env.SUPABASE_URL || FALLBACK_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    FALLBACK_SUPABASE_PUBLISHABLE_KEY;
  return { url, key };
}

/**
 * Public readiness probe used by the sign-in screen.
 * It reads only Supabase's public Auth settings and never exposes secrets.
 */
export const getAuthReadiness = createServerFn({ method: "GET" }).handler(async () => {
  const { url, key } = publicSupabaseConfig();
  const response = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: key },
  });

  if (!response.ok) {
    return {
      authReachable: false,
      googleEnabled: false,
      status: response.status,
    };
  }

  const settings = (await response.json()) as {
    external?: Record<string, boolean | undefined>;
  };

  return {
    authReachable: true,
    googleEnabled: settings.external?.google === true,
    status: response.status,
  };
});

/**
 * A browser session is not considered healthy until both Supabase Auth and the
 * RLS-protected Data API accept the same user JWT. The auth middleware verifies
 * the token with /auth/v1/user; this harmless query then verifies the Data API.
 */
export const verifyAuthenticatedBackend = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase
      .from("projects")
      .select("id")
      .limit(1);

    if (error) {
      throw new Error(`Supabase Data API rejected the authenticated session: ${error.message}`);
    }

    return { ok: true, userId: context.userId };
  });
