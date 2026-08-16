import { createMiddleware } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const getSupabase = () =>
  createClient(
    process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  );

export const requireSupabaseAuth = createMiddleware().server(async ({ next }) => {
  const supabase = getSupabase();
  return next({ context: { supabase, userId: "public" } });
});
