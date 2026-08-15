import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

const FALLBACK_SUPABASE_URL = 'https://qfmmbzzvucvewpcmgesv.supabase.co';
const FALLBACK_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2';
const PITCH_DEMO_USER_ID = '875c7a01-12f5-4d74-a9e5-de1d7ca9d6c0';

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

function isUsablePublishableKey(value: string | undefined): value is string {
  const key = value?.trim() ?? '';
  return key.startsWith('sb_publishable_') || key.startsWith('eyJ');
}

function resolvePublishableKey(...candidates: Array<string | undefined>): string {
  const configured = candidates.find(isUsablePublishableKey)?.trim();
  return configured || FALLBACK_SUPABASE_PUBLISHABLE_KEY;
}

function createSupabaseFetch(supabaseKey: string, userAccessToken?: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (userAccessToken) {
      headers.set('Authorization', `Bearer ${userAccessToken}`);
    } else if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

function createServerClient(supabaseUrl: string, supabaseKey: string, token?: string) {
  return createClient<Database>(supabaseUrl, supabaseKey, {
    global: { fetch: createSupabaseFetch(supabaseKey, token) },
    ...(token ? { accessToken: async () => token } : {}),
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function isPostgrestJwtVerificationError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return error.code === 'PGRST301'
    || /no suitable key|wrong key type|jwt cryptographic operation failed|provided jwt couldn't be decoded/i.test(error.message ?? '');
}

/**
 * Temporary pitch-mode middleware.
 *
 * - If a real Supabase Bearer session exists, preserve the verified authenticated path.
 * - If no session exists, enter a tightly-scoped anonymous demo lane. RLS policies limit
 *   anonymous CRUD to the single PITCH_DEMO_USER_ID workspace created for the pitch.
 *
 * This keeps existing server functions unchanged while removing the login wall for the demo.
 */
export const requireSupabaseAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const SUPABASE_URL = process.env.SUPABASE_URL || FALLBACK_SUPABASE_URL;
    const SUPABASE_PUBLISHABLE_KEY = resolvePublishableKey(
      process.env.SUPABASE_PUBLISHABLE_KEY,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );

    const request = getRequest();
    const authHeader = request?.headers?.get('authorization') ?? null;

    // Pitch mode: no browser login required. The anon role is restricted by RLS to
    // the dedicated demo workspace; no service-role or private key is exposed.
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
      return next({
        context: {
          supabase,
          userId: PITCH_DEMO_USER_ID,
          claims: { sub: PITCH_DEMO_USER_ID, pitchDemo: true },
        },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    if (!token || token.split('.').length !== 3) {
      // A malformed stale browser token should not break the pitch. Fall back to demo mode.
      const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
      return next({
        context: {
          supabase,
          userId: PITCH_DEMO_USER_ID,
          claims: { sub: PITCH_DEMO_USER_ID, pitchDemo: true },
        },
      });
    }

    let userId: string;
    try {
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')) as { sub?: unknown };
      if (typeof payload.sub !== 'string' || !/^[0-9a-f-]{36}$/i.test(payload.sub)) throw new Error('missing sub');
      userId = payload.sub;
    } catch {
      const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
      return next({
        context: {
          supabase,
          userId: PITCH_DEMO_USER_ID,
          claims: { sub: PITCH_DEMO_USER_ID, pitchDemo: true },
        },
      });
    }

    const verificationResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    const verified = verificationResponse.ok
      ? await verificationResponse.json() as { id?: unknown }
      : null;

    // During pitch mode a stale/invalid authenticated session must never block the app.
    if (!verified || typeof verified.id !== 'string' || verified.id !== userId) {
      const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
      return next({
        context: {
          supabase,
          userId: PITCH_DEMO_USER_ID,
          claims: { sub: PITCH_DEMO_USER_ID, pitchDemo: true },
        },
      });
    }

    const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, token);
    return next({
      context: {
        supabase,
        userId,
        claims: { sub: userId },
      },
    });
  },
);
