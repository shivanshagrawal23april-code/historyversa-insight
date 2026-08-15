# Temporary HistoryVerse pitch mode

Authentication is intentionally bypassed for the Monday pitch. Browser visitors use a single RLS-scoped demo workspace; no service-role key is exposed.

After the pitch, restore the normal auth route/guard and remove the `pitch_demo_anon` / `pitch_demo_cache` policies from Supabase.
