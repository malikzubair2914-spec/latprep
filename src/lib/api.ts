/**
 * Data access layer.
 *
 * Two backends behind one API:
 *   • Supabase (when configured) — questions are fetched through the SECURITY
 *     DEFINER functions in supabase/schema.sql §11. Answer keys are NEVER part
 *     of a question payload; they are released only by check_answer() (practice)
 *     or submit_attempt() (exams/papers).
 *   • Local demo (no credentials) — falls back to the bundled seed data and the
 *     localStorage store so the site runs with zero setup.
 *
 * Components talk to THIS module, not to the database or the seed data directly.
 */

import { supabase, isSupabaseConfigured } from './supabase';
import * as store from './store';
import type { AttemptAnswer, Question, UserProgress } from './types';

/** Loose shape returned by the safe question RPCs (no answer key). */
interface SafeQuestion {
  id: string;
  subject_id: string;
  chapter_id: string | null;
  topic_id: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  statement: string;
  statement_urdu: string | null;
  options: string[];
  lesson_slug: string | null;
  source: string | null;
  year: number | null;
}

function toQuestion(q: SafeQuestion): Question {
  return {
    id: q.id,
    subjectId: q.subject_id,
    chapterId: q.chapter_id ?? undefined,
    topicId: q.topic_id ?? undefined,
    difficulty: q.difficulty,
    statement: q.statement,
    statementUrdu: q.statement_urdu ?? undefined,
    options: q.options,
    // Deliberately withheld — populated only via checkAnswer()/submitAttempt().
    correctIndex: -1,
    explanation: '',
    lessonSlug: q.lesson_slug ?? undefined,
    source: q.source ?? undefined,
    year: q.year ?? undefined,
  };
}

async function localData(): Promise<any> {
  return import('@/lib/data');
}

/* ── question delivery ─────────────────────────────────────────── */

export interface QuestionFilter {
  subjectIds?: string[];
  chapterIds?: string[];
  topicIds?: string[];
  difficulties?: string[];
  limit?: number;
}

export async function fetchQuestions(filter: QuestionFilter): Promise<Question[]> {
  if (supabase) {
    const { data, error } = await supabase.rpc('get_practice_questions', {
      p_subject_ids: filter.subjectIds ?? null,
      p_chapter_ids: filter.chapterIds ?? null,
      p_topic_ids: filter.topicIds ?? null,
      p_difficulties: filter.difficulties ?? null,
      p_limit: filter.limit ?? 50,
    });
    if (error) throw error;
    return (data as SafeQuestion[]).map(toQuestion);
  }

  const data = await localData();
  return data.selectQuestions({
    subjectIds: filter.subjectIds,
    chapterIds: filter.chapterIds,
    topicIds: filter.topicIds,
    difficulty: filter.difficulties?.[0] ?? 'mixed',
    count: filter.limit ?? 50,
    order: 'sequential',
  });
}

export async function fetchQuestionsByIds(ids: string[]): Promise<Question[]> {
  if (!ids.length) return [];
  if (supabase) {
    const { data, error } = await supabase.rpc('get_questions_by_ids', { p_ids: ids });
    if (error) throw error;
    return (data as SafeQuestion[]).map(toQuestion);
  }
  const data = await localData();
  return data.getQuestionsByIds(ids);
}

/* ── answer checking (practice instant feedback) ───────────────── */

export interface AnswerFeedback {
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
}

export async function checkAnswer(questionId: string, selectedIndex: number): Promise<AnswerFeedback | null> {
  if (supabase) {
    const { data, error } = await supabase.rpc('check_answer', {
      p_question_id: questionId,
      p_selected_index: selectedIndex,
    });
    if (error) throw error;
    const row = (data as AnswerFeedback[] | null)?.[0];
    return row ?? null;
  }

  const data = await localData();
  const q: Question | undefined = data.getQuestionsByIds([questionId])[0];
  if (!q) return null;
  return {
    isCorrect: q.correctIndex === selectedIndex,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  };
}

/* ── attempts ──────────────────────────────────────────────────── */

export interface StartAttemptInput {
  mode: string;
  title?: string;
  referenceId?: string;
  config: unknown;
  questionIds: string[];
  durationSeconds?: number;
}

export interface StartAttemptResult {
  attemptId: string;
  questions: Question[];
}

export async function startAttempt(input: StartAttemptInput): Promise<StartAttemptResult | null> {
  if (supabase) {
    const { data, error } = await supabase.rpc('start_attempt', {
      p_mode: input.mode,
      p_title: input.title ?? null,
      p_reference_id: input.referenceId ?? null,
      p_config: input.config ?? {},
      p_question_ids: input.questionIds,
      p_duration_seconds: input.durationSeconds ?? 0,
    });
    if (error) throw error;
    const payload = data as { attemptId: string; questions: SafeQuestion[] };
    return { attemptId: payload.attemptId, questions: payload.questions.map(toQuestion) };
  }
  // Local mode: questions already come from the bundled data layer.
  const questions = await fetchQuestionsByIds(input.questionIds);
  return { attemptId: `local-${Date.now().toString(36)}`, questions };
}

export interface SubmitAttemptResult {
  score: number;
  total: number;
  solutions: { questionId: string; correctIndex: number; explanation: string }[];
}

export async function submitAttempt(
  attemptId: string,
  answers: AttemptAnswer[],
): Promise<SubmitAttemptResult | null> {
  if (supabase) {
    const { data, error } = await supabase.rpc('submit_attempt', {
      p_attempt_id: attemptId,
      p_answers: answers,
    });
    if (error) throw error;
    return data as SubmitAttemptResult;
  }
  // Local mode: scoring already happens in the client store.
  return null;
}

/* ── progress ──────────────────────────────────────────────────── */

export async function fetchProgress(): Promise<UserProgress> {
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id;
    if (!uid) return store.getProgress();
    const { data: row } = await supabase
      .from('user_progress')
      .select('completed_lesson_ids, bookmarked_lesson_ids, bookmarked_question_ids, revision_queue, last_lesson_slug, streak_days, last_active_date, earned_badge_ids')
      .eq('user_id', uid)
      .maybeSingle();
    if (!row) return store.getProgress();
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
  return store.getProgress();
}

/* ── contact enquiries ─────────────────────────────────────────── */

export interface EnquiryInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export async function submitEnquiry(input: EnquiryInput): Promise<{ ok: boolean; error?: string }> {
  if (!input.name.trim()) return { ok: false, error: 'Please enter your name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (input.message.trim().length < 10) return { ok: false, error: 'Please write a slightly longer message.' };

  if (!supabase) {
    // Offline demo: validate + succeed locally (nothing is persisted server-side).
    return { ok: true };
  }

  const { error } = await supabase.from('contact_enquiries').insert({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    subject: input.subject?.trim() || null,
    message: input.message.trim(),
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export const apiMode = isSupabaseConfigured ? 'supabase' : 'local';
