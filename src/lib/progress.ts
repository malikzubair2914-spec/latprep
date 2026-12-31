/**
 * Progress & attempt persistence — Supabase (primary) with a local fallback.
 *
 * This is the single seam the student-facing UI talks to for:
 *   • lesson completion / bookmarks / revision queue / last-lesson + streak
 *   • past attempts (dashboard analytics)
 *
 * Backends:
 *   • Supabase — reads come straight from the `user_progress` and `attempts`
 *     tables (owner-scoped by RLS). Writes to `user_progress` are optimistic:
 *     the in-memory cache updates instantly for a snappy UI, then an upsert is
 *     fired off. Attempts are NOT written here — the server-side `submit_attempt`
 *     function owns scoring and persistence so results can never be forged.
 *   • Local demo (no credentials) — delegates to src/lib/store.ts so the whole
 *     site still works with zero setup.
 *
 * Nothing here trusts client-side numbers: the DB/service layer is the source
 * of truth for roles, scores and answer keys.
 */

import { supabase } from './supabase';
import * as store from './store';
import type { Attempt, AttemptAnswer, ID, QuizConfig, UserProgress } from './types';

const emptyProgress: UserProgress = {
  completedLessonIds: [],
  bookmarkedQuestionIds: [],
  bookmarkedLessonIds: [],
  revisionQueue: [],
  streakDays: 0,
  earnedBadgeIds: [],
};

/* ── in-memory cache (Supabase mode) ───────────────────────────── */

let cache: UserProgress = emptyProgress;
let attemptsCache: Attempt[] = [];
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((l) => l());
}

/** Re-render hook — mirrors store.subscribe so components barely change. */
export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/* ── row → domain mapping ──────────────────────────────────────── */

function rowToProgress(row: any): UserProgress {
  return {
    completedLessonIds: row.completed_lesson_ids ?? [],
    bookmarkedLessonIds: row.bookmarked_lesson_ids ?? [],
    bookmarkedQuestionIds: row.bookmarked_question_ids ?? [],
    revisionQueue: row.revision_queue ?? [],
    lastLessonSlug: row.last_lesson_slug ?? undefined,
    streakDays: row.streak_days ?? 0,
    lastActiveDate: row.last_active_date ?? undefined,
    earnedBadgeIds: row.earned_badge_ids ?? [],
  };
}

function rowToAttempt(row: any): Attempt {
  return {
    id: row.id,
    userId: row.user_id ?? '',
    config: (row.config ?? {}) as QuizConfig,
    startedAt: row.started_at ?? new Date().toISOString(),
    finishedAt: row.finished_at ?? undefined,
    answers: [],
    score: row.score ?? 0,
    total: row.total ?? 0,
    durationSeconds: row.duration_seconds ?? 0,
    completed: row.completed ?? false,
  };
}

/* ── hydration ─────────────────────────────────────────────────── */

export async function hydrate(): Promise<void> {
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  const uid = data.user?.id;
  if (!uid) {
    cache = emptyProgress;
    attemptsCache = [];
    emit();
    return;
  }
  const [progressRes, attemptsRes] = await Promise.all([
    supabase.from('user_progress').select('*').eq('user_id', uid).maybeSingle(),
    supabase
      .from('attempts')
      .select('id, user_id, config, score, total, duration_seconds, completed, started_at, finished_at')
      .eq('user_id', uid)
      .order('started_at', { ascending: false })
      .limit(100),
  ]);
  cache = progressRes.data ? rowToProgress(progressRes.data) : emptyProgress;
  attemptsCache = (attemptsRes.data ?? []).map(rowToAttempt);
  emit();
}

// Browser-only side effects: never run during static prerender (no session).
if (supabase && typeof window !== 'undefined') {
  void hydrate();
  supabase.auth.onAuthStateChange(() => {
    void hydrate();
  });
}

/* ── reads ─────────────────────────────────────────────────────── */

export function getProgress(): UserProgress {
  return supabase ? cache : store.getProgress();
}

export function getAttempts(): Attempt[] {
  return supabase ? attemptsCache : store.getAttempts();
}

/* ── writes (user_progress) ────────────────────────────────────── */

async function persistProgress(): Promise<void> {
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  const uid = data.user?.id;
  if (!uid) return;
  await supabase.from('user_progress').upsert({
    user_id: uid,
    completed_lesson_ids: cache.completedLessonIds,
    bookmarked_lesson_ids: cache.bookmarkedLessonIds,
    bookmarked_question_ids: cache.bookmarkedQuestionIds,
    revision_queue: cache.revisionQueue,
    last_lesson_slug: cache.lastLessonSlug ?? null,
    streak_days: cache.streakDays,
    last_active_date: cache.lastActiveDate ?? null,
    earned_badge_ids: cache.earnedBadgeIds,
  });
}

export function updateProgress(patch: Partial<UserProgress>): UserProgress {
  if (!supabase) return store.updateProgress(patch);
  cache = { ...cache, ...patch };
  emit();
  void persistProgress();
  return cache;
}

export function toggleLessonComplete(lessonId: ID): UserProgress {
  const set = new Set(getProgress().completedLessonIds);
  set.has(lessonId) ? set.delete(lessonId) : set.add(lessonId);
  return updateProgress({ completedLessonIds: [...set] });
}

export function toggleBookmarkQuestion(questionId: ID): UserProgress {
  const set = new Set(getProgress().bookmarkedQuestionIds);
  set.has(questionId) ? set.delete(questionId) : set.add(questionId);
  return updateProgress({ bookmarkedQuestionIds: [...set] });
}

export function toggleBookmarkLesson(lessonId: ID): UserProgress {
  const set = new Set(getProgress().bookmarkedLessonIds);
  set.has(lessonId) ? set.delete(lessonId) : set.add(lessonId);
  return updateProgress({ bookmarkedLessonIds: [...set] });
}

export function addToRevisionQueue(questionIds: ID[]): UserProgress {
  const set = new Set(getProgress().revisionQueue);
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

export function saveAttempt(attempt: Attempt): void {
  if (!supabase) {
    store.saveAttempt(attempt);
    return;
  }
  // Supabase: the `submit_attempt` RPC already persisted the scored row.
  // Keep the cache warm for an instant dashboard update, then re-sync.
  attemptsCache = [attempt, ...attemptsCache].slice(0, 100);
  emit();
  void hydrate();
}

/** Convenience: refresh the cached snapshot after a server-side attempt. */
export function refresh(): void {
  void hydrate();
}

export type { AttemptAnswer };
