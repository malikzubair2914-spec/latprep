import type { Badge, WeekendChallenge, StudyPlan } from '@/lib/types';
import { getQuestionsBySubject } from './questions';

export const badges: Badge[] = [
  { id: 'bd-1', slug: 'first-steps', name: 'First Steps', description: 'Attempt your first practice quiz.', icon: 'Footprints', tier: 'bronze', requirement: 'Attempt 10 questions', threshold: 10, metric: 'questions_attempted' },
  { id: 'bd-2', slug: 'century', name: 'Century', description: 'Answer 100 questions.', icon: 'Target', tier: 'silver', requirement: 'Attempt 100 questions', threshold: 100, metric: 'questions_attempted' },
  { id: 'bd-3', slug: 'sharp-shooter', name: 'Sharp Shooter', description: 'Reach 80% accuracy.', icon: 'Crosshair', tier: 'silver', requirement: '80% overall accuracy', threshold: 80, metric: 'accuracy' },
  { id: 'bd-4', slug: 'scholar', name: 'Scholar', description: 'Complete 25 lessons.', icon: 'GraduationCap', tier: 'gold', requirement: 'Complete 25 lessons', threshold: 25, metric: 'lessons_completed' },
  { id: 'bd-5', slug: 'mock-master', name: 'Mock Master', description: 'Finish 2 full mock exams.', icon: 'ClipboardCheck', tier: 'gold', requirement: 'Complete 2 mock exams', threshold: 2, metric: 'mock_exams' },
  { id: 'bd-6', slug: 'streak-7', name: 'Consistency', description: 'Maintain a 7-day streak.', icon: 'Flame', tier: 'gold', requirement: '7-day study streak', threshold: 7, metric: 'streak_days' },
  { id: 'bd-7', slug: 'unstoppable', name: 'Unstoppable', description: 'Answer 500 questions.', icon: 'Rocket', tier: 'platinum', requirement: 'Attempt 500 questions', threshold: 500, metric: 'questions_attempted' },
  { id: 'bd-8', slug: 'perfectionist', name: 'Perfectionist', description: 'Reach 95% accuracy.', icon: 'Crown', tier: 'platinum', requirement: '95% overall accuracy', threshold: 95, metric: 'accuracy' },
];

export function getBadgeBySlug(slug: string): Badge | undefined {
  return badges.find((b) => b.slug === slug);
}

/* ── Weekend challenges ────────────────────────────────────────── */
function challengeIds(offset: number): string[] {
  const ids: string[] = [];
  ['sub-eng', 'sub-gk', 'sub-is', 'sub-ps'].forEach((sid) => {
    const pool = getQuestionsBySubject(sid);
    for (let i = 0; i < Math.min(8, pool.length); i++) ids.push(pool[(i + offset) % pool.length].id);
  });
  return ids;
}

export const weekendChallenges: WeekendChallenge[] = [
  {
    id: 'wc-1',
    title: 'Weekend Challenge — Mixed Blitz',
    weekStart: '2026-01-03',
    weekEnd: '2026-01-04',
    durationMinutes: 30,
    questionIds: challengeIds(0),
    description: 'A 32-question mixed-sprint across English, GK, Islamic Studies and Pakistan Studies. Ranking resets every Monday.',
    prize: 'Top 10 scorers earn the Weekend Warrior badge.',
  },
];

/* ── Study plans ───────────────────────────────────────────────── */
const subjectRotation = ['english', 'general-knowledge', 'islamic-studies', 'pakistan-studies', 'urdu', 'basic-mathematics'];

function makeDays(span: 15 | 30): StudyPlan['days'] {
  const days: StudyPlan['days'] = [];
  for (let d = 1; d <= span; d++) {
    const primary = subjectRotation[(d - 1) % subjectRotation.length];
    const secondary = subjectRotation[d % subjectRotation.length];
    days.push({
      day: d,
      focus: d % 5 === 0 ? `Revision & mock drill (${primary} + ${secondary})` : `${primary} lessons + practice`,
      subjectSlugs: d % 5 === 0 ? [primary, secondary] : [primary],
      tasks:
        d % 5 === 0
          ? [`Timed 25-question drill (${primary})`, 'Review every wrong answer', 'Update your revision queue']
          : [`Read 2–3 lessons on ${primary}`, 'Attempt 20 topic MCQs', 'Write down 5 new facts to memorise'],
    });
  }
  return days;
}

export const studyPlans: StudyPlan[] = [
  {
    id: 'plan-15',
    slug: '15-day-plan',
    title: '15-Day Intensive LAT Plan',
    span: 15,
    summary: 'A fast, high-intensity sprint for students with limited time. Expect 3–4 focused hours per day.',
    days: makeDays(15),
  },
  {
    id: 'plan-30',
    slug: '30-day-plan',
    title: '30-Day Complete LAT Plan',
    span: 30,
    summary: 'A balanced month-long plan that covers every subject twice with spaced revision and two mock exams.',
    days: makeDays(30),
  },
];

export function getStudyPlanBySlug(slug: string): StudyPlan | undefined {
  return studyPlans.find((p) => p.slug === slug);
}

/* ── Pricing (free + optional premium) ─────────────────────────── */
export const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 'Rs 0',
    period: 'forever',
    highlight: false,
    features: [
      'Full learning hub access',
      'Topic-wise MCQ practice',
      'Past papers (study + timed)',
      '2 full mock exams',
      'Progress dashboard & badges',
      'Wrong-answer revision queue',
    ],
    cta: 'Start free',
    href: '/register',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'Rs 1,499',
    period: 'one-time',
    highlight: true,
    features: [
      'Everything in Free',
      'Additional full-length mock exams',
      'Advanced analytics & PDF reports',
      'Priority weekend challenges',
      'Model essay library (expanded)',
      'Downloadable study notes',
    ],
    cta: 'Go Premium',
    href: '/register?plan=premium',
  },
];
