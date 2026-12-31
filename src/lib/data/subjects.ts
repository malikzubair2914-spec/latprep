import type { Subject } from '@/lib/types';

/**
 * The six LAT subjects.
 *
 * Marks distribution is stored as data (not hardcoded in UI) so an administrator
 * can update it in Supabase if the official HEC syllabus changes. The default
 * values below reflect the widely published LAT pattern:
 *   English 20 · General Knowledge 20 · Islamic Studies 10 ·
 *   Pakistan Studies 10 · Urdu 10 · Mathematics 5  →  75 MCQs
 *   + Essay & Personal Statement 25 marks          →  100 total
 */
export const subjects: Subject[] = [
  {
    id: 'sub-eng',
    slug: 'english',
    name: 'English',
    marks: 20,
    accent: 'brand',
    icon: 'Languages',
    tagline: 'Grammar, vocabulary & comprehension',
    description:
      'Build command of synonyms, antonyms, grammar, prepositions, tenses, sentence correction and reading comprehension — the highest-weighted MCQs on the LAT.',
    order: 1,
  },
  {
    id: 'sub-gk',
    slug: 'general-knowledge',
    name: 'General Knowledge',
    marks: 20,
    accent: 'gold',
    icon: 'Globe2',
    tagline: 'World affairs & current events',
    description:
      'Master world geography, capitals, international organisations, notable personalities, current affairs, science and international relations.',
    order: 2,
  },
  {
    id: 'sub-is',
    slug: 'islamic-studies',
    name: 'Islamic Studies',
    marks: 10,
    accent: 'pine',
    icon: 'BookOpenText',
    tagline: 'Quran, Hadith & Seerah',
    description:
      'Study the Quran, Hadith, Seerah, pillars of Islam, Islamic history, the Khulafa-e-Rashideen and the Ghazwat.',
    order: 3,
  },
  {
    id: 'sub-ps',
    slug: 'pakistan-studies',
    name: 'Pakistan Studies',
    marks: 10,
    accent: 'brand',
    icon: 'Landmark',
    tagline: 'Movement, constitution & geography',
    description:
      'Cover the Pakistan Movement, key historical events, constitutional history, geography, national personalities and landmarks.',
    order: 4,
  },
  {
    id: 'sub-urdu',
    slug: 'urdu',
    name: 'Urdu',
    nameUrdu: 'اردو',
    marks: 10,
    accent: 'gold',
    icon: 'PenLine',
    tagline: 'گرامر، الفاظ اور تصانیف',
    description:
      'Strengthen Urdu grammar, vocabulary, muhavarat, synonyms, antonyms, comprehension and literature.',
    order: 5,
  },
  {
    id: 'sub-math',
    slug: 'basic-mathematics',
    name: 'Basic Mathematics',
    marks: 5,
    accent: 'pine',
    icon: 'Sigma',
    tagline: 'Arithmetic & basic algebra',
    description:
      'Refresh arithmetic, percentages, ratios, averages, fractions, basic algebra, geometry and mental calculation.',
    order: 6,
  },
];

export const totalMcqMarks = subjects.reduce((sum, s) => sum + s.marks, 0); // 75
export const writtenMarks = 25;
export const totalExamMarks = totalMcqMarks + writtenMarks; // 100

export function getSubjectBySlug(slug: string): Subject | undefined {
  return subjects.find((s) => s.slug === slug);
}
