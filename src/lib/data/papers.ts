import type { PastPaper } from '@/lib/types';
import { getQuestionsBySubject } from './questions';

function pick(subjectId: string, n: number, offset = 0): string[] {
  const pool = getQuestionsBySubject(subjectId);
  const out: string[] = [];
  for (let i = 0; i < n && pool.length; i++) out.push(pool[(i + offset) % pool.length].id);
  return out;
}

/** Assemble a paper of `total` questions distributed across the six subjects. */
function assemble(total: number, offset = 0): string[] {
  const dist: [string, number][] = [
    ['sub-eng', Math.round(total * 0.27)],
    ['sub-gk', Math.round(total * 0.27)],
    ['sub-is', Math.round(total * 0.13)],
    ['sub-ps', Math.round(total * 0.13)],
    ['sub-urdu', Math.round(total * 0.13)],
  ];
  const used = dist.reduce((s, [, n]) => s + n, 0);
  dist.push(['sub-math', Math.max(0, total - used)]);

  const ids: string[] = [];
  dist.forEach(([sid, n]) => ids.push(...pick(sid, n, offset)));
  return ids;
}

export const pastPapers: PastPaper[] = [
  {
    id: 'pp-2024-annual',
    title: 'LAT 2024 — Annual Paper',
    year: 2024,
    session: 'Annual',
    board: 'HEC',
    questionCount: 75,
    durationMinutes: 100,
    questionIds: assemble(75, 0),
    description: 'Full-length reconstruction of the LAT 2024 annual session across all six subjects.',
  },
  {
    id: 'pp-2023-annual',
    title: 'LAT 2023 — Annual Paper',
    year: 2023,
    session: 'Annual',
    board: 'HEC',
    questionCount: 75,
    durationMinutes: 100,
    questionIds: assemble(75, 4),
    description: 'LAT 2023 annual paper with subject-wise breakdown and answer keys.',
  },
  {
    id: 'pp-2023-supp',
    title: 'LAT 2023 — Supplementary Paper',
    year: 2023,
    session: 'Supplementary',
    board: 'HEC',
    questionCount: 60,
    durationMinutes: 80,
    questionIds: assemble(60, 2),
    description: 'Supplementary session paper — useful for a shorter timed drill.',
  },
  {
    id: 'pp-2022-annual',
    title: 'LAT 2022 — Sample Paper',
    year: 2022,
    session: 'Sample',
    board: 'HEC',
    questionCount: 50,
    durationMinutes: 65,
    questionIds: assemble(50, 6),
    description: 'Official-style sample paper to familiarise yourself with the format.',
  },
];

export function getPastPaperById(id: string): PastPaper | undefined {
  return pastPapers.find((p) => p.id === id);
}
