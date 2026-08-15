import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

// Pitch mode is deliberately pinned to the verified production project. Do not allow
// stale Vercel SUPABASE_URL / key variables to route requests to older inactive projects.
const SUPABASE_URL = 'https://qfmmbzzvucvewpcmgesv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2';
const PITCH_DEMO_USER_ID = '875c7a01-12f5-4d74-a9e5-de1d7ca9d6c0';

function createSupabaseFetch(userAccessToken?: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    if (userAccessToken) {
      headers.set('Authorization', `Bearer ${userAccessToken}`);
    } else if (headers.get('Authorization') === `Bearer ${SUPABASE_PUBLISHABLE_KEY}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', SUPABASE_PUBLISHABLE_KEY);
    return fetch(input, { ...init, headers });
  };
}

function createServerClient(token?: string) {
  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    db: { schema: 'public' },
    global: { fetch: createSupabaseFetch(token) },
    ...(token ? { accessToken: async () => token } : {}),
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * The historical name is retained because existing AI functions already import it.
 * During the pitch this means: "is this a database/persistence problem that must NOT
 * block the AI answer?". Any PostgREST schema/JWT/table-cache failure is recoverable
 * for Q&A; the answer proceeds statelessly and persistence is simply skipped.
 */
export function isPostgrestJwtVerificationError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return error.code === 'PGRST301'
    || error.code === 'PGRST002'
    || error.code === 'PGRST200'
    || error.code === 'PGRST202'
    || error.code === '42P01'
    || error.code === '42501'
    || /no suitable key|wrong key type|jwt cryptographic operation failed|provided jwt couldn't be decoded|schema cache|could not find the table|relation .* does not exist|permission denied/i.test(error.message ?? '');
}

export const isRecoverablePitchDatabaseError = isPostgrestJwtVerificationError;

/**
 * Temporary Monday pitch-mode middleware.
 *
 * Every server function is forced onto the known HistoryVerse Production project and
 * the public schema. A valid real user session is preserved; otherwise requests use the
 * RLS-restricted demo workspace. Invalid/stale browser tokens fall back to demo mode
 * instead of blocking the product.
 */
export const requireSupabaseAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const request = getRequest();
    const authHeader = request?.headers?.get('authorization') ?? null;

    const enterDemo = () => next({
      context: {
        supabase: createServerClient(),
        userId: PITCH_DEMO_USER_ID,
        claims: { sub: PITCH_DEMO_USER_ID, pitchDemo: true },
      },
    });

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return enterDemo();
    }

    const token = authHeader.replace('Bearer ', '');
    if (!token || token.split('.').length !== 3) {
      return enterDemo();
    }

    let userId: string;
    try {
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')) as { sub?: unknown };
      if (typeof payload.sub !== 'string' || !/^[0-9a-f-]{36}$/i.test(payload.sub)) throw new Error('missing sub');
      userId = payload.sub;
    } catch {
      return enterDemo();
    }

    try {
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

      if (!verified || typeof verified.id !== 'string' || verified.id !== userId) {
        return enterDemo();
      }
    } catch {
      // A temporary Auth/network problem must not break the Monday demo.
      return enterDemo();
    }

    return next({
      context: {
        supabase: createServerClient(token),
        userId,
        claims: { sub: userId },
      },
    });
  },
);
