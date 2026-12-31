import type { MockExam } from '@/lib/types';
import { getQuestionsBySubject } from './questions';

/** LAT blueprints: how many MCQs each subject contributes to a 75-question paper. */
export const latBlueprint: { subjectId: string; count: number }[] = [
  { subjectId: 'sub-eng', count: 20 },
  { subjectId: 'sub-gk', count: 20 },
  { subjectId: 'sub-is', count: 10 },
  { subjectId: 'sub-ps', count: 10 },
  { subjectId: 'sub-urdu', count: 10 },
  { subjectId: 'sub-math', count: 5 },
];

function pick(subjectId: string, n: number, offset = 0): string[] {
  const pool = getQuestionsBySubject(subjectId);
  const out: string[] = [];
  for (let i = 0; i < n && pool.length; i++) out.push(pool[(i + offset) % pool.length].id);
  return out;
}

function buildIds(offset: number): string[] {
  const ids: string[] = [];
  latBlueprint.forEach(({ subjectId, count }) => ids.push(...pick(subjectId, count, offset)));
  return ids;
}

export const mockExams: MockExam[] = [
  {
    id: 'mock-1',
    slug: 'full-length-lat-mock-1',
    title: 'Full-Length LAT Mock Exam 1',
    description:
      'A complete 75-question LAT simulation (English 20, GK 20, Islamic Studies 10, Pakistan Studies 10, Urdu 10, Maths 5) under exam timing.',
    durationMinutes: 100,
    totalMarks: 75,
    questionIds: buildIds(0),
    blueprint: latBlueprint,
  },
  {
    id: 'mock-2',
    slug: 'full-length-lat-mock-2',
    title: 'Full-Length LAT Mock Exam 2',
    description:
      'A second full simulation with a different question set — ideal for measuring improvement between attempts.',
    durationMinutes: 100,
    totalMarks: 75,
    questionIds: buildIds(7),
    blueprint: latBlueprint,
  },
];

export function getMockExamBySlug(slug: string): MockExam | undefined {
  return mockExams.find((m) => m.slug === slug);
}

export function getMockExamById(id: string): MockExam | undefined {
  return mockExams.find((m) => m.id === id);
}
