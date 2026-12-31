/**
 * Authentication — Supabase Auth (primary) with a local offline fallback.
 *
 * When PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY are set, every call here
 * talks to Supabase Auth and the `profiles` table (role lookups). Session
 * persistence + refresh are handled by supabase-js (localStorage under the
 * hood), and `onAuthChange` bridges auth events to React.
 *
 * When Supabase is NOT configured, calls fall back to the local demo store in
 * src/lib/store.ts so the site still runs with zero setup. Nothing here ever
 * touches a service-role key; authorization is enforced by RLS in the database.
 */

import { supabase, isSupabaseConfigured } from './supabase';
import * as local from './store';
import type { SessionUser } from './types';

export interface AuthResult {
  ok: boolean;
  user?: SessionUser;
  error?: string;
  /** True when Supabase requires the user to confirm their email first. */
  needsEmailConfirmation?: boolean;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

/** Which backend is active — surfaced in the UI as a small "mode" badge. */
export const authMode: 'supabase' | 'local' = isSupabaseConfigured ? 'supabase' : 'local';
export const isLocalMode = (): boolean => authMode === 'local';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ── profile → SessionUser mapping ─────────────────────────────── */

interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  role: 'student' | 'admin' | 'editor';
  created_at: string;
}

async function loadProfile(userId: string, fallbackEmail = '', fallbackName = ''): Promise<SessionUser> {
  // The role comes from the DATABASE, never from client state.
  const { data } = await supabase!
    .from('profiles')
    .select('id, email, full_name, role, created_at')
    .eq('id', userId)
    .maybeSingle<ProfileRow>();

  return {
    id: userId,
    email: data?.email ?? fallbackEmail,
    fullName: data?.full_name ?? fallbackName,
    // `editor` is an admin-equivalent operator in the UI; DB remains the source of truth.
    role: data?.role === 'student' ? 'student' : 'admin',
    createdAt: data?.created_at ?? new Date().toISOString(),
  };
}

/* ── register ──────────────────────────────────────────────────── */

export async function register(input: RegisterInput): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim()) return { ok: false, error: 'Please enter your full name.' };
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (input.password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' };

  if (!supabase) {
    return local.register({ fullName: input.fullName, email, password: input.password });
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: { full_name: input.fullName.trim() },
      emailRedirectTo: `${window.location.origin}/dashboard`,
    },
  });

  if (error) return { ok: false, error: error.message };

  // Email-confirmation ON → no session yet (handle_new_user() already created
  // the profile row + user_progress row server-side).
  if (!data.session || !data.user) {
    return { ok: true, needsEmailConfirmation: true };
  }

  const user = await loadProfile(data.user.id, email, input.fullName.trim());
  return { ok: true, user };
}

/* ── login / logout ────────────────────────────────────────────── */

export async function login(email: string, password: string): Promise<AuthResult> {
  const e = email.trim().toLowerCase();

  if (!supabase) return local.login(e, password);

  const { data, error } = await supabase.auth.signInWithPassword({ email: e, password });
  if (error) return { ok: false, error: error.message };
  if (!data.user) return { ok: false, error: 'Unable to sign in.' };

  const user = await loadProfile(data.user.id, e);
  return { ok: true, user };
}

export async function logout(): Promise<void> {
  if (!supabase) {
    local.logout();
    return;
  }
  await supabase.auth.signOut();
}

/* ── session ───────────────────────────────────────────────────── */

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!supabase) return local.getSession();

  const { data } = await supabase.auth.getSession();
  const u = data.session?.user;
  if (!u) return null;
  return loadProfile(u.id, u.email ?? '', (u.user_metadata?.full_name as string) ?? '');
}

export function onAuthChange(cb: (user: SessionUser | null) => void): () => void {
  if (!supabase) {
    return local.subscribe(() => cb(local.getSession()));
  }
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const u = session?.user;
    if (!u) {
      cb(null);
      return;
    }
    // Fetch the profile (and DB role) asynchronously.
    loadProfile(u.id, u.email ?? '', (u.user_metadata?.full_name as string) ?? '').then(cb);
  });
  return () => data.subscription.unsubscribe();
}

/* ── password reset / update ───────────────────────────────────── */

export async function sendPasswordReset(email: string): Promise<AuthResult> {
  const e = email.trim().toLowerCase();
  if (!EMAIL_RE.test(e)) return { ok: false, error: 'Please enter a valid email address.' };
  if (!supabase) return { ok: false, error: 'Password reset is unavailable in offline demo mode.' };

  const { error } = await supabase.auth.resetPasswordForEmail(e, {
    redirectTo: `${window.location.origin}/login?reset=1`,
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function updatePassword(password: string): Promise<AuthResult> {
  if (password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' };
  if (!supabase) return { ok: false, error: 'Not available in offline demo mode.' };

  const { error } = await supabase.auth.updateUser({ password });
  return error ? { ok: false, error: error.message } : { ok: true };
}
