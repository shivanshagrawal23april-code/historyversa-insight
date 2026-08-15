import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

const FALLBACK_SUPABASE_URL = 'https://qfmmbzzvucvewpcmgesv.supabase.co';
const FALLBACK_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2';

function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

function isUsablePublishableKey(value: string | undefined): value is string {
  const key = value?.trim() ?? '';
  // Accept Supabase's publishable key format and the legacy anon JWT format.
  // Never let a secret/service-role key or an accidental Gemini key reach the browser client.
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

    // The publishable key belongs in `apikey`; the signed user JWT belongs in
    // `Authorization`. Explicitly overwrite the SDK default so PostgREST never
    // attempts to parse `sb_publishable_...` as a JWT.
    if (userAccessToken) {
      headers.set('Authorization', `Bearer ${userAccessToken}`);
    } else if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}


export function isPostgrestJwtVerificationError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return error.code === 'PGRST301'
    || /no suitable key|wrong key type|jwt cryptographic operation failed|provided jwt couldn't be decoded/i.test(error.message ?? '');
}

export const requireSupabaseAuth = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const SUPABASE_URL = process.env.SUPABASE_URL || FALLBACK_SUPABASE_URL;
    const SUPABASE_PUBLISHABLE_KEY = resolvePublishableKey(
      process.env.SUPABASE_PUBLISHABLE_KEY,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );

    const request = getRequest();

    if (!request?.headers) {
      throw new Error('Unauthorized: No request headers available');
    }

    const authHeader = request.headers.get('authorization');

    if (!authHeader) {
      throw new Error('Unauthorized: No authorization header provided');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new Error('Unauthorized: Only Bearer tokens are supported');
    }

    const token = authHeader.replace('Bearer ', '');
    if (!token || token.split('.').length !== 3) {
      throw new Error('Unauthorized: Invalid token');
    }

    let userId: string;
    try {
      const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')) as { sub?: unknown };
      if (typeof payload.sub !== 'string' || !/^[0-9a-f-]{36}$/i.test(payload.sub)) throw new Error('missing sub');
      userId = payload.sub;
    } catch {
      throw new Error('Unauthorized: Invalid token');
    }

    // Verification must use a client without the `accessToken` option.
    // supabase-js intentionally disables auth.getUser() on accessToken-managed clients.
    const authVerifier = createClient<Database>(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        global: {
          fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY),
        },
        auth: {
          storage: undefined,
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data: verified, error: verificationError } = await authVerifier.auth.getUser(token);
    if (verificationError || !verified.user || verified.user.id !== userId) {
      throw new Error('Unauthorized: Supabase session could not be verified');
    }

    const supabase = createClient<Database>(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        global: {
          fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY, token),
        },
        accessToken: async () => token,
        auth: {
          storage: undefined,
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    // The database receives the original Bearer token for every query. Supabase
    // validates it before applying RLS, so an untrusted token cannot read or
    // write any protected row.
    return next({
      context: {
        supabase,
        userId,
        claims: { sub: userId },
      },
    });
  },
);
