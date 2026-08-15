// Browser Supabase client for the Monday pitch.
// IMPORTANT: pitch mode is intentionally pinned to the verified HistoryVerse Production
// Supabase project so stale Vercel environment variables cannot silently route the app
// to one of the older/inactive Supabase projects.
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = 'https://qfmmbzzvucvewpcmgesv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2';

function createSupabaseFetch(): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));

    // Supabase publishable keys belong in `apikey`. Do not let the SDK accidentally
    // reuse a publishable key as a Bearer token, which PostgREST would try to parse as JWT.
    if (headers.get('Authorization') === `Bearer ${SUPABASE_PUBLISHABLE_KEY}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', SUPABASE_PUBLISHABLE_KEY);
    return fetch(input, { ...init, headers });
  };
}

function createSupabaseClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    db: { schema: 'public' },
    global: { fetch: createSupabaseFetch() },
    auth: {
      storage: typeof window !== 'undefined' ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let client: ReturnType<typeof createSupabaseClient> | undefined;

export const supabase = new Proxy({} as ReturnType<typeof createSupabaseClient>, {
  get(_, prop, receiver) {
    if (!client) client = createSupabaseClient();
    return Reflect.get(client, prop, receiver);
  },
});
