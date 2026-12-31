import type { LatUpdate, Faq, Announcement, SiteStat } from '@/lib/types';

/* ── Announcement ticker ───────────────────────────────────────── */
export const announcements: Announcement[] = [
  { id: 'an-1', text: 'LAT 2026 registration is open — build your 30-day plan today.', href: '/exam-details', tone: 'success' },
  { id: 'an-2', text: 'New: two full-length mock exams with detailed analytics.', href: '/mock-exam', tone: 'info' },
  { id: 'an-3', text: 'Weekend Challenge resets every Saturday at 9:00 AM.', href: '/weekend-challenge', tone: 'warning' },
];

/* ── LAT updates / blog ────────────────────────────────────────── */
export const latUpdates: LatUpdate[] = [
  {
    id: 'up-1',
    slug: 'lat-2026-registration-dates',
    title: 'LAT 2026 Registration and Test Dates Announced',
    category: 'Announcement',
    date: '2026-01-15',
    pinned: true,
    excerpt: 'The registration window, test dates and eligibility criteria for the 2026 Law Admission Test have been published.',
    body: [
      'The Law Admission Test (LAT) for 2026 will be conducted by the Higher Education Commission (HEC). Candidates must register through the official HEC portal within the announced window.',
      'Eligibility: candidates must have completed Higher Secondary Certificate (HSC) or an equivalent qualification with at least 50% marks.',
      'Always confirm exact dates, fees and centres on the official HEC website — this page summarises publicly available information for study planning only.',
    ],
  },
  {
    id: 'up-2',
    slug: 'how-to-attempt-lat-essay',
    title: 'How to Attempt the LAT Essay Section',
    category: 'Guide',
    date: '2026-01-08',
    excerpt: 'The essay and personal statement carry 25 marks. Here is a repeatable method to score well.',
    body: [
      'Allocate roughly 10 minutes to planning and 25 minutes to writing. Choose a topic you can support with concrete examples.',
      'Structure: a clear introduction stating your position, two or three body paragraphs each with one idea and an example, and a conclusion that answers "so what?".',
      'Write legibly, keep sentences short, and reserve three minutes to proofread for spelling and grammar.',
    ],
  },
  {
    id: 'up-3',
    slug: 'lat-syllabus-marks-distribution',
    title: 'Understanding the LAT Syllabus and Marks Distribution',
    category: 'Syllabus',
    date: '2025-12-20',
    excerpt: 'A subject-by-subject breakdown of the 100-mark LAT and where to focus your effort.',
    body: [
      'The MCQ portion totals 75 marks: English 20, General Knowledge 20, Islamic Studies 10, Pakistan Studies 10, Urdu 10 and Basic Mathematics 5.',
      'The written portion contributes 25 marks through an essay and a personal statement.',
      'Weight your revision towards the highest-mark subjects while protecting a daily baseline across all six.',
    ],
  },
  {
    id: 'up-4',
    slug: 'lat-result-and-merit',
    title: 'How LAT Results and Merit Are Calculated',
    category: 'Result',
    date: '2025-12-05',
    excerpt: 'Understanding how your LAT score feeds into university merit lists.',
    body: [
      'Most law schools combine LAT marks with your intermediate (HSC) percentage to compute merit.',
      'A strong LAT score can compensate for a modest HSC percentage, which is why targeted practice pays off.',
      'Check each university\u2019s prospectus for its exact weighting formula.',
    ],
  },
];

export function getUpdateBySlug(slug: string): LatUpdate | undefined {
  return latUpdates.find((u) => u.slug === slug);
}

/* ── FAQs ──────────────────────────────────────────────────────── */
export const faqs: Faq[] = [
  { id: 'fq-1', category: 'General', question: 'What is the LAT and who needs it?', answer: 'The Law Admission Test (LAT) is a standardised test required for admission to LLB programmes at HEC-recognised universities in Pakistan. It is typically taken after HSC/A-Levels.' },
  { id: 'fq-2', category: 'General', question: 'Is LATPrep free to use?', answer: 'Yes. The core learning hub, practice engine, past papers and mock exams are free. An optional premium plan unlocks additional full-length mocks and analytics.' },
  { id: 'fq-3', category: 'Exam', question: 'How many questions are on the LAT?', answer: 'The MCQ portion has 75 questions (English 20, GK 20, Islamic Studies 10, Pakistan Studies 10, Urdu 10, Maths 5) plus an essay and personal statement worth 25 marks.' },
  { id: 'fq-4', category: 'Exam', question: 'Is there negative marking in the LAT?', answer: 'According to the published pattern there is no negative marking, though you should always confirm the current official rules before your attempt.' },
  { id: 'fq-5', category: 'Platform', question: 'Can I practice subject-wise and topic-wise?', answer: 'Yes. The practice engine lets you build a custom quiz by subject, chapter, topic, difficulty, question count and timing, with random or sequential order.' },
  { id: 'fq-6', category: 'Platform', question: 'Does the platform track my progress?', answer: 'Every attempt is saved. Your dashboard shows accuracy, subject-wise breakdown, completed lessons, streaks, badges and a wrong-answer revision queue.' },
  { id: 'fq-7', category: 'Exam', question: 'How is the essay scored?', answer: 'The written section is marked on content, organisation and language. Our essay library shows model answers and frameworks.' },
  { id: 'fq-8', category: 'Platform', question: 'Can I use LATPrep on mobile?', answer: 'Yes — the platform is fully responsive across desktop, tablet and mobile.' },
];

/* ── Homepage stats (clearly marked launch placeholders until live counts exist) ── */
export const launchStats: SiteStat[] = [
  { label: 'Practice MCQs', value: '500+', placeholder: true },
  { label: 'Subjects covered', value: '6', placeholder: false },
  { label: 'Full mock exams', value: '2', placeholder: false },
  { label: 'Past papers', value: '4', placeholder: true },
];

/* ── Why LAT matters + comparison ──────────────────────────────── */
export const whyLatMatters = [
  { title: 'Gateway to LLB', text: 'A qualifying LAT score is mandatory for admission to HEC-recognised law programmes across Pakistan.' },
  { title: 'Merit mover', text: 'The LAT is often weighted heavily in merit, so a strong score can offset a modest intermediate percentage.' },
  { title: 'Measurable skill', text: 'It tests reasoning, language and general awareness — skills you can train systematically.' },
];

export const preparationComparison = {
  old: [
    'Random YouTube lectures with no structure',
    'Guessing answers with no explanations',
    'No timed practice before exam day',
    'No idea which subjects are weakest',
    'Last-minute cramming',
  ],
  structured: [
    'A clear syllabus mapped to every topic',
    'Explanations and a wrong-answer revision queue',
    'Full mock exams under real timing',
    'Subject-wise analytics that reveal weak areas',
    'A written 15- or 30-day plan you can follow daily',
  ],
};
