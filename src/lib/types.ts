/**
 * LAWPREP — domain types.
 *
 * These mirror the Supabase schema in /supabase/schema.sql 1:1 so the local
 * seed data and the live database are interchangeable through the repository
 * layer (src/lib/data/index.ts).
 */

export type ID = string;
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Subject {
  id: ID;
  slug: string;
  name: string;
  nameUrdu?: string;
  /** Marks that this subject contributes to the LAT (subject to official HEC syllabus). */
  marks: number;
  /** Accent colour token used across cards/charts. */
  accent: string;
  icon: string;
  tagline: string;
  description: string;
  order: number;
}

export interface Chapter {
  id: ID;
  subjectId: ID;
  title: string;
  slug: string;
  summary: string;
  order: number;
}

export interface Topic {
  id: ID;
  chapterId: ID;
  subjectId: ID;
  title: string;
  slug: string;
  order: number;
}

export type LessonBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'callout'; tone: 'info' | 'tip' | 'warning' | 'important'; title?: string; text: string }
  | { type: 'definition'; term: string; meaning: string }
  | { type: 'example'; title?: string; text: string }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'video'; title: string; url: string };

export interface Lesson {
  id: ID;
  topicId: ID;
  chapterId: ID;
  subjectId: ID;
  title: string;
  slug: string;
  summary: string;
  estMinutes: number;
  order: number;
  blocks: LessonBlock[];
  pdfUrl?: string;
  published: boolean;
}

export interface Question {
  id: ID;
  subjectId: ID;
  chapterId?: ID;
  topicId?: ID;
  difficulty: Difficulty;
  statement: string;
  statementUrdu?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  /** Related lesson slug for "learn more" links. */
  lessonSlug?: string;
  source?: string;
  year?: number;
}

export interface PastPaper {
  id: ID;
  title: string;
  year: number;
  session: 'Annual' | 'Supplementary' | 'Mock' | 'Sample';
  board?: string;
  questionCount: number;
  durationMinutes: number;
  questionIds: ID[];
  description: string;
}

export interface MockExam {
  id: ID;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalMarks: number;
  questionIds: ID[];
  blueprint: { subjectId: ID; count: number }[];
}

export interface EssaySection {
  heading: string;
  body: string;
}

export interface Essay {
  id: ID;
  slug: string;
  title: string;
  titleUrdu?: string;
  category: string;
  language: 'English' | 'Urdu';
  level: 'Basic' | 'Intermediate' | 'Advanced';
  readMinutes: number;
  outline: string[];
  introduction: string;
  sections: EssaySection[];
  conclusion: string;
  modelAnswer?: string;
}

export interface PersonalStatement {
  id: ID;
  slug: string;
  title: string;
  focus: string;
  readMinutes: number;
  wordCount: number;
  framework: { step: string; guidance: string }[];
  sample: string;
  tips: string[];
}

export interface LatUpdate {
  id: ID;
  slug: string;
  title: string;
  category: 'Announcement' | 'Deadline' | 'Result' | 'Syllabus' | 'Guide';
  date: string;
  pinned?: boolean;
  excerpt: string;
  body: string[];
}

export interface Faq {
  id: ID;
  question: string;
  answer: string;
  category: string;
}

export interface Badge {
  id: ID;
  slug: string;
  name: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  /** Requirement description shown to the student. */
  requirement: string;
  threshold: number;
  metric: 'questions_attempted' | 'lessons_completed' | 'accuracy' | 'mock_exams' | 'streak_days';
}

export interface WeekendChallenge {
  id: ID;
  title: string;
  weekStart: string;
  weekEnd: string;
  durationMinutes: number;
  questionIds: ID[];
  description: string;
  prize?: string;
}

export interface StudyPlanDay {
  day: number;
  focus: string;
  subjectSlugs: string[];
  tasks: string[];
}

export interface StudyPlan {
  id: ID;
  slug: string;
  title: string;
  span: 15 | 30;
  summary: string;
  days: StudyPlanDay[];
}

export interface SiteStat {
  label: string;
  value: string;
  /** True when the figure is a launch placeholder rather than a live DB count. */
  placeholder?: boolean;
}

export interface Announcement {
  id: ID;
  text: string;
  href?: string;
  tone?: 'info' | 'success' | 'warning';
}

/* ── Runtime / user-generated shapes (stored in DB or local store) ── */

export interface QuizConfig {
  mode: 'practice' | 'subject-test' | 'custom' | 'mock' | 'past-paper' | 'revision' | 'weekend';
  subjectIds: ID[];
  chapterIds?: ID[];
  topicIds?: ID[];
  count: number;
  difficulty: Difficulty | 'mixed';
  timed: boolean;
  durationMinutes?: number;
  order: 'random' | 'sequential';
  instantFeedback: boolean;
  title?: string;
  referenceId?: ID;
}

export interface AttemptAnswer {
  questionId: ID;
  selectedIndex: number | null;
  flagged: boolean;
  timeSpentSeconds: number;
}

export interface Attempt {
  id: ID;
  userId: string;
  config: QuizConfig;
  startedAt: string;
  finishedAt?: string;
  answers: AttemptAnswer[];
  score: number;
  total: number;
  durationSeconds: number;
  completed: boolean;
}

export interface UserProgress {
  completedLessonIds: ID[];
  bookmarkedQuestionIds: ID[];
  bookmarkedLessonIds: ID[];
  revisionQueue: ID[];
  lastLessonSlug?: string;
  streakDays: number;
  lastActiveDate?: string;
  earnedBadgeIds: ID[];
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: 'student' | 'admin';
  createdAt: string;
}
