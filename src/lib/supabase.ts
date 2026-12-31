/**
 * Supabase client.
 *
 * When PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY are absent (the default
 * offline setup) this module returns `null` and the app transparently falls back
 * to the local store in src/lib/store.ts. No secret keys are ever bundled here —
 * only the public anon key belongs in frontend code. Privileged operations rely
 * on Row Level Security (see /supabase/rls.sql).
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const turnstileSiteKey = (import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined) || '';
