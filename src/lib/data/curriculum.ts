import type { Chapter, Topic } from '@/lib/types';

/**
 * Curriculum skeleton: Subject → Chapter → Topic.
 * Lessons are derived from topics in ./lessons.ts.
 */

interface ChapterSeed {
  slug: string;
  title: string;
  summary: string;
  topics: { slug: string; title: string }[];
}

const raw: Record<string, ChapterSeed[]> = {
  'sub-eng': [
    {
      slug: 'vocabulary-word-power',
      title: 'Vocabulary & Word Power',
      summary: 'Synonyms, antonyms, one-word substitutions and idioms that recur in the LAT English paper.',
      topics: [
        { slug: 'synonyms', title: 'Synonyms' },
        { slug: 'antonyms', title: 'Antonyms' },
        { slug: 'one-word-substitution', title: 'One-word Substitution' },
        { slug: 'idioms-phrases', title: 'Idioms & Phrases' },
      ],
    },
    {
      slug: 'grammar-essentials',
      title: 'Grammar Essentials',
      summary: 'The core grammatical rules tested directly and through sentence correction.',
      topics: [
        { slug: 'parts-of-speech', title: 'Parts of Speech' },
        { slug: 'tenses', title: 'Tenses' },
        { slug: 'prepositions', title: 'Prepositions' },
        { slug: 'subject-verb-agreement', title: 'Subject–Verb Agreement' },
      ],
    },
    {
      slug: 'sentence-skills',
      title: 'Sentence Skills',
      summary: 'Correcting, transforming and completing sentences accurately.',
      topics: [
        { slug: 'sentence-correction', title: 'Sentence Correction' },
        { slug: 'active-passive-voice', title: 'Active & Passive Voice' },
        { slug: 'direct-indirect-speech', title: 'Direct & Indirect Speech' },
      ],
    },
    {
      slug: 'reading-comprehension',
      title: 'Reading Comprehension',
      summary: 'Techniques for tackling unseen passages quickly and accurately.',
      topics: [
        { slug: 'skimming-scanning', title: 'Skimming & Scanning' },
        { slug: 'inference-questions', title: 'Inference Questions' },
        { slug: 'vocabulary-in-context', title: 'Vocabulary in Context' },
      ],
    },
  ],
  'sub-gk': [
    {
      slug: 'world-geography',
      title: 'World Geography',
      summary: 'Physical and political geography frequently examined in General Knowledge.',
      topics: [
        { slug: 'continents-oceans', title: 'Continents & Oceans' },
        { slug: 'countries-capitals', title: 'Countries & Capitals' },
        { slug: 'rivers-mountains-deserts', title: 'Rivers, Mountains & Deserts' },
      ],
    },
    {
      slug: 'international-organisations',
      title: 'International Organisations',
      summary: 'HQs, founding dates and mandates of major global bodies.',
      topics: [
        { slug: 'united-nations', title: 'United Nations & its Agencies' },
        { slug: 'oic-saarc-asean', title: 'OIC, SAARC & ASEAN' },
        { slug: 'imf-world-bank-wto', title: 'IMF, World Bank & WTO' },
      ],
    },
    {
      slug: 'notable-personalities',
      title: 'Notable Personalities',
      summary: 'Scientists, inventors and world leaders worth memorising.',
      topics: [
        { slug: 'scientists-inventors', title: 'Scientists & Inventors' },
        { slug: 'world-leaders', title: 'World Leaders' },
      ],
    },
    {
      slug: 'science-discovery',
      title: 'Science & Discovery',
      summary: 'Foundational science facts and landmark discoveries.',
      topics: [
        { slug: 'physics-basics', title: 'Physics Basics' },
        { slug: 'biology-basics', title: 'Biology Basics' },
      ],
    },
    {
      slug: 'current-affairs',
      title: 'Current Affairs',
      summary: 'Recent national and international developments.',
      topics: [
        { slug: 'pakistan-affairs', title: 'Pakistan Affairs' },
        { slug: 'global-affairs', title: 'Global Affairs' },
        { slug: 'international-relations', title: 'International Relations' },
      ],
    },
  ],
  'sub-is': [
    {
      slug: 'quran-hadith',
      title: 'Quran & Hadith',
      summary: 'Structure, themes and preservation of the Quran and the science of Hadith.',
      topics: [
        { slug: 'introduction-to-quran', title: 'Introduction to the Quran' },
        { slug: 'major-themes', title: 'Major Themes of the Quran' },
        { slug: 'hadith-sciences', title: 'Hadith Sciences' },
      ],
    },
    {
      slug: 'seerah',
      title: 'Seerah',
      summary: 'The life of the Prophet Muhammad ﷺ and its lessons.',
      topics: [
        { slug: 'life-in-makkah', title: 'Life in Makkah' },
        { slug: 'life-in-madinah', title: 'Life in Madinah' },
        { slug: 'ghazwat', title: 'Ghazwat (Battles)' },
      ],
    },
    {
      slug: 'pillars-practice',
      title: 'Pillars & Practice',
      summary: 'The five pillars, the rightly-guided caliphs and Islamic history.',
      topics: [
        { slug: 'five-pillars', title: 'Five Pillars of Islam' },
        { slug: 'khulafa-e-rashideen', title: 'Khulafa-e-Rashideen' },
        { slug: 'islamic-history', title: 'Islamic History' },
      ],
    },
  ],
  'sub-ps': [
    {
      slug: 'pakistan-movement',
      title: 'Pakistan Movement',
      summary: 'From early reformists to the creation of Pakistan.',
      topics: [
        { slug: 'early-reformists', title: 'Early Reformists' },
        { slug: 'two-nation-theory', title: 'Two-Nation Theory' },
        { slug: 'lahore-resolution', title: 'Lahore Resolution' },
      ],
    },
    {
      slug: 'constitutional-history',
      title: 'Constitutional History',
      summary: 'The constitutional journey of Pakistan.',
      topics: [
        { slug: 'early-constitutions', title: 'Early Constitutions' },
        { slug: 'constitution-1973', title: 'Constitution of 1973' },
      ],
    },
    {
      slug: 'geography-pakistan',
      title: 'Geography of Pakistan',
      summary: 'Provinces, rivers, mountains and resources.',
      topics: [
        { slug: 'provinces-capitals', title: 'Provinces & Capitals' },
        { slug: 'rivers-mountains-pk', title: 'Rivers & Mountains' },
      ],
    },
    {
      slug: 'personalities-landmarks',
      title: 'National Personalities & Landmarks',
      summary: 'Key figures and iconic sites.',
      topics: [
        { slug: 'national-personalities', title: 'National Personalities' },
        { slug: 'important-landmarks', title: 'Important Landmarks' },
      ],
    },
  ],
  'sub-urdu': [
    {
      slug: 'urdu-grammar',
      title: 'Urdu Grammar — قواعد',
      summary: 'اسم، فعل، حرف، محاورات اور مترادفات۔',
      topics: [
        { slug: 'ism-fail-harf', title: 'اسم، فعل اور حرف' },
        { slug: 'muhavarat', title: 'محاورات و ضرب الامثال' },
        { slug: 'mutradif-mutazad', title: 'مترادفات و متضادات' },
      ],
    },
    {
      slug: 'urdu-literature',
      title: 'Urdu Literature',
      summary: 'Classical prose and poetry.',
      topics: [
        { slug: 'classical-prose', title: 'Classical Prose' },
        { slug: 'poetry', title: 'Poetry' },
      ],
    },
    {
      slug: 'urdu-comprehension',
      title: 'Urdu Comprehension',
      summary: 'غزل، نظم اور عبارت فہمی۔',
      topics: [{ slug: 'urdu-comprehension-topic', title: 'عبارت فہمی' }],
    },
  ],
  'sub-math': [
    {
      slug: 'arithmetic',
      title: 'Arithmetic',
      summary: 'Percentages, ratios and averages.',
      topics: [
        { slug: 'percentages', title: 'Percentages' },
        { slug: 'ratios-proportions', title: 'Ratios & Proportions' },
        { slug: 'averages', title: 'Averages' },
      ],
    },
    {
      slug: 'fractions-decimals',
      title: 'Fractions & Decimals',
      summary: 'Operations and conversions.',
      topics: [{ slug: 'operations-fractions', title: 'Operations on Fractions' }],
    },
    {
      slug: 'algebra-geometry',
      title: 'Basic Algebra & Geometry',
      summary: 'Simple equations, perimeter and area.',
      topics: [
        { slug: 'simple-equations', title: 'Simple Equations' },
        { slug: 'perimeter-area', title: 'Perimeter & Area' },
      ],
    },
  ],
};

export const chapters: Chapter[] = [];
export const topics: Topic[] = [];

let chapterOrder = 0;
for (const [subjectId, list] of Object.entries(raw)) {
  list.forEach((ch, ci) => {
    const chapterId = `ch-${subjectId.replace('sub-', '')}-${ci + 1}`;
    chapters.push({
      id: chapterId,
      subjectId,
      title: ch.title,
      slug: `${subjectId.replace('sub-', '')}-${ch.slug}`,
      summary: ch.summary,
      order: ci + 1,
    });
    ch.topics.forEach((tp, ti) => {
      topics.push({
        id: `tp-${chapterId}-${ti + 1}`,
        chapterId,
        subjectId,
        title: tp.title,
        slug: `${chapterId}-${tp.slug}`,
        order: ti + 1,
      });
    });
    chapterOrder += 1;
  });
}

export { chapterOrder };

export function getChaptersBySubject(subjectId: string): Chapter[] {
  return chapters.filter((c) => c.subjectId === subjectId).sort((a, b) => a.order - b.order);
}

export function getTopicsByChapter(chapterId: string): Topic[] {
  return topics.filter((t) => t.chapterId === chapterId).sort((a, b) => a.order - b.order);
}

export function getTopicsBySubject(subjectId: string): Topic[] {
  return topics.filter((t) => t.subjectId === subjectId);
}

export function getChapterBySlug(slug: string): Chapter | undefined {
  return chapters.find((c) => c.slug === slug);
}

export function getTopicBySlug(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}
