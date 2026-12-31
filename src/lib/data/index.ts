/**
 * Repository / data-access layer.
 *
 * Today this reads from the bundled seed data so the platform runs with zero
 * configuration. Each function is written so it can be swapped for a Supabase
 * query (see /supabase/schema.sql) with the same signature — the UI never talks
 * to the data source directly.
 */

export * from './subjects';
export * from './curriculum';
export * from './lessons';
export * from './questions';
export * from './papers';
export * from './mock';
export * from './written';
export * from './misc';
export * from './badges';

import { questions, getQuestionsBySubject } from './questions';
import { subjects } from './subjects';
import { lessons, getLessonsBySubject } from './lessons';
import { pastPapers } from './papers';
import { mockExams } from './mock';
import type { Difficulty, Question } from '@/lib/types';

export interface SubjectSummary {
  subjectId: string;
  lessonCount: number;
  questionCount: number;
}

export function getSubjectSummaries(): SubjectSummary[] {
  return subjects.map((s) => ({
    subjectId: s.id,
    lessonCount: getLessonsBySubject(s.id).length,
    questionCount: getQuestionsBySubject(s.id).length,
  }));
}

export interface QuizBuildOptions {
  subjectIds?: string[];
  chapterIds?: string[];
  topicIds?: string[];
  difficulty?: Difficulty | 'mixed';
  count: number;
  order?: 'random' | 'sequential';
  seed?: number;
}

/**
 * Build a question set for the practice engine from filters. Kept in the data
 * layer so practice, mock exams and past papers all share one selection path.
 */
export function selectQuestions(opts: QuizBuildOptions): Question[] {
  let pool = questions;
  if (opts.subjectIds?.length) pool = pool.filter((q) => opts.subjectIds!.includes(q.subjectId));
  if (opts.chapterIds?.length) pool = pool.filter((q) => q.chapterId && opts.chapterIds!.includes(q.chapterId));
  if (opts.topicIds?.length) pool = pool.filter((q) => q.topicId && opts.topicIds!.includes(q.topicId));
  if (opts.difficulty && opts.difficulty !== 'mixed') pool = pool.filter((q) => q.difficulty === opts.difficulty);

  if (opts.order === 'sequential') {
    const seq = [...pool];
    return seq.slice(0, opts.count);
  }

  // Deterministic-ish shuffle so repeated builds differ but stay stable per seed.
  const arr = [...pool];
  let seed = (opts.seed ?? Date.now()) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, opts.count);
}

/** Platform-wide aggregate counts used on the homepage / dashboards. */
export function getPlatformCounts() {
  return {
    subjects: subjects.length,
    lessons: lessons.length,
    questions: questions.length,
    pastPapers: pastPapers.length,
    mockExams: mockExams.length,
  };
}

export function getQuestionsByIds(ids: string[]): Question[] {
  const map = new Map(questions.map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)).filter((q): q is Question => Boolean(q));
}
