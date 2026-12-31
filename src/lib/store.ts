/**
 * Client-side store.
 *
 * Provides auth + progress + attempt persistence for the offline/local build.
 * When a Supabase project is configured, the same shapes are written to the
 * database (see /supabase/schema.sql) — this module is the single seam.
 *
 * NOTE: local accounts use a non-cryptographic hash purely to avoid storing a
 * raw password string in the browser. This is a development convenience only;
 * production auth is handled by Supabase Authentication.
 */

import type { Attempt, SessionUser, UserProgress, ID } from './types';

const NS = 'latprep:v1';
const K_SESSION = `${NS}:session`;
const K_USERS = `${NS}:users`;
const K_PROGRESS = (uid: string) => `${NS}:progress:${uid}`;
const K_ATTEMPTS = (uid: string) => `${NS}:attempts:${uid}`;

interface StoredUser extends SessionUser {
  passwordHash: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResult {
  ok: boolean;
  user?: SessionUser;
  error?: string;
}

/* ── helpers ───────────────────────────────────────────────────── */

function hash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  return `h${(h >>> 0).toString(16)}`;
}

function read<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / disabled — ignore */
  }
}

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}
export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/* ── users ─────────────────────────────────────────────────────── */

function getUsers(): StoredUser[] {
  const users = read<StoredUser[]>(K_USERS, []);
  if (users.length === 0) {
    const admin: StoredUser = {
      id: 'u-admin',
      email: 'admin@latprep.pk',
      fullName: 'LATPrep Admin',
      role: 'admin',
      createdAt: new Date().toISOString(),
      passwordHash: hash('Admin@12345'),
    };
    const demo: StoredUser = {
      id: 'u-demo',
      email: 'student@latprep.pk',
      fullName: 'Demo Student',
      role: 'student',
      createdAt: new Date().toISOString(),
      passwordHash: hash('Student@12345'),
    };
    write(K_USERS, [admin, demo]);
    return [admin, demo];
  }
  return users;
}

function toSession(u: StoredUser): SessionUser {
  const { passwordHash: _ph, ...rest } = u;
  return rest;
}

/* ── auth ──────────────────────────────────────────────────────── */

export function register(input: RegisterInput): AuthResult {
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim()) return { ok: false, error: 'Please enter your full name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (input.password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' };

  const users = getUsers();
  if (users.some((u) => u.email === email)) return { ok: false, error: 'An account with this email already exists.' };

  const user: StoredUser = {
    id: `u-${Date.now().toString(36)}`,
    email,
    fullName: input.fullName.trim(),
    role: 'student',
    createdAt: new Date().toISOString(),
    passwordHash: hash(input.password),
  };
  write(K_USERS, [...users, user]);
  write<SessionUser>(K_SESSION, toSession(user));
  ensureProgress(user.id);
  emit();
  return { ok: true, user: toSession(user) };
}

export function login(email: string, password: string): AuthResult {
  const e = email.trim().toLowerCase();
  const user = getUsers().find((u) => u.email === e);
  if (!user || user.passwordHash !== hash(password)) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  write<SessionUser>(K_SESSION, toSession(user));
  ensureProgress(user.id);
  emit();
  return { ok: true, user: toSession(user) };
}

export function logout(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(K_SESSION);
  emit();
}

export function getSession(): SessionUser | null {
  return read<SessionUser | null>(K_SESSION, null);
}

export function isAdmin(): boolean {
  return getSession()?.role === 'admin';
}

/* ── progress ──────────────────────────────────────────────────── */

const emptyProgress: UserProgress = {
  completedLessonIds: [],
  bookmarkedQuestionIds: [],
  bookmarkedLessonIds: [],
  revisionQueue: [],
  streakDays: 0,
  earnedBadgeIds: [],
};

function ensureProgress(uid: string): void {
  const existing = read<UserProgress | null>(K_PROGRESS(uid), null);
  if (!existing) write(K_PROGRESS(uid), emptyProgress);
}

export function getProgress(): UserProgress {
  const s = getSession();
  if (!s) return emptyProgress;
  return { ...emptyProgress, ...read<Partial<UserProgress>>(K_PROGRESS(s.id), {}) };
}

export function updateProgress(patch: Partial<UserProgress>): UserProgress {
  const s = getSession();
  if (!s) return emptyProgress;
  const next = { ...getProgress(), ...patch };
  write(K_PROGRESS(s.id), next);
  emit();
  return next;
}

export function toggleLessonComplete(lessonId: ID): UserProgress {
  const p = getProgress();
  const set = new Set(p.completedLessonIds);
  set.has(lessonId) ? set.delete(lessonId) : set.add(lessonId);
  return updateProgress({ completedLessonIds: [...set] });
}

export function toggleBookmarkQuestion(questionId: ID): UserProgress {
  const p = getProgress();
  const set = new Set(p.bookmarkedQuestionIds);
  set.has(questionId) ? set.delete(questionId) : set.add(questionId);
  return updateProgress({ bookmarkedQuestionIds: [...set] });
}

export function toggleBookmarkLesson(lessonId: ID): UserProgress {
  const p = getProgress();
  const set = new Set(p.bookmarkedLessonIds);
  set.has(lessonId) ? set.delete(lessonId) : set.add(lessonId);
  return updateProgress({ bookmarkedLessonIds: [...set] });
}

export function addToRevisionQueue(questionIds: ID[]): UserProgress {
  const p = getProgress();
  const set = new Set(p.revisionQueue);
  questionIds.forEach((id) => set.add(id));
  return updateProgress({ revisionQueue: [...set] });
}

export function setLastLesson(slug: string): UserProgress {
  const p = getProgress();
  const today = new Date().toISOString().slice(0, 10);
  let streakDays = p.streakDays;
  if (p.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    streakDays = p.lastActiveDate === yesterday ? p.streakDays + 1 : 1;
  }
  return updateProgress({ lastLessonSlug: slug, lastActiveDate: today, streakDays });
}

/* ── attempts ──────────────────────────────────────────────────── */

export function getAttempts(): Attempt[] {
  const s = getSession();
  if (!s) return [];
  return read<Attempt[]>(K_ATTEMPTS(s.id), []);
}

export function saveAttempt(attempt: Attempt): void {
  const s = getSession();
  if (!s) return;
  const all = getAttempts();
  const idx = all.findIndex((a) => a.id === attempt.id);
  if (idx >= 0) all[idx] = attempt;
  else all.unshift(attempt);
  write(K_ATTEMPTS(s.id), all.slice(0, 100));
  emit();
}

/* ── admin ─────────────────────────────────────────────────────── */

export function listUsers(): SessionUser[] {
  return getUsers().map(toSession);
}
