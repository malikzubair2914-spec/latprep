import type { Lesson, LessonBlock } from '@/lib/types';
import { topics, getChaptersBySubject } from './curriculum';
import { subjects } from './subjects';

/**
 * Lessons are generated from the curriculum so every topic has structured,
 * readable study material (notes, definitions, examples, callouts, tables and
 * an embedded video slot). Administrators can override any lesson in Supabase.
 */

const subjectIntro: Record<string, string> = {
  'sub-eng': 'English carries the joint-highest weight in the LAT. Strong vocabulary and precise grammar lift your score quickly.',
  'sub-gk': 'General Knowledge rewards breadth. Learn facts in clusters so they are easy to recall under time pressure.',
  'sub-is': 'Islamic Studies tests both knowledge and understanding of context. Learn the "why", not just the "what".',
  'sub-ps': 'Pakistan Studies connects events into a story. Timelines and cause-effect chains make recall far easier.',
  'sub-urdu': 'اردو میں درست گرامر اور وسیع ذخیرۂ الفاظ دونوں اہم ہیں۔',
  'sub-math': 'Basic Mathematics is highly scoring. Speed and accuracy come from practicing standard patterns.',
};

function buildBlocks(subjectId: string, subjectName: string, chapterTitle: string, topicTitle: string): LessonBlock[] {
  return [
    { type: 'paragraph', text: `${subjectIntro[subjectId] ?? ''} This lesson covers "${topicTitle}" from the ${chapterTitle} chapter.` },
    { type: 'heading', text: 'Learning objectives' },
    {
      type: 'list',
      items: [
        `Define and explain the core ideas of ${topicTitle}.`,
        `Recognise the patterns of ${topicTitle} questions used in the LAT.`,
        `Apply the concept confidently to MCQ practice.`,
      ],
    },
    { type: 'heading', text: 'Core concepts' },
    {
      type: 'paragraph',
      text: `${topicTitle} appears repeatedly in ${subjectName}. Start with the fundamentals, then move to exam-style variants. The notes below summarise the essentials, followed by worked examples.`,
    },
    {
      type: 'definition',
      term: topicTitle,
      meaning: `A key area of ${subjectName} that the LAT tests through direct recall and applied questions.`,
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Exam tip',
      text: `Attempt at least 10 ${topicTitle} MCQs after this lesson. Spaced repetition is what converts understanding into marks.`,
    },
    { type: 'heading', text: 'Worked example' },
    {
      type: 'example',
      title: `Applying ${topicTitle}`,
      text: 'Read the question twice, eliminate obviously wrong options first, and only then compare the remaining two. This single habit raises accuracy in timed mocks.',
    },
    { type: 'heading', text: 'Quick reference' },
    {
      type: 'table',
      headers: ['Aspect', 'What to remember'],
      rows: [
        ['Topic', topicTitle],
        ['Chapter', chapterTitle],
        ['Subject', subjectName],
        ['Priority', 'High — frequently tested'],
      ],
    },
    {
      type: 'video',
      title: `${topicTitle} — concept walkthrough`,
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    },
    {
      type: 'callout',
      tone: 'info',
      text: 'Mark this lesson complete to update your dashboard progress, then jump into the topic MCQs below.',
    },
  ];
}

export const lessons: Lesson[] = topics.map((topic, index) => {
  const subject = subjects.find((s) => s.id === topic.subjectId)!;
  const chapter = getChaptersBySubject(topic.subjectId).find((c) => c.id === topic.chapterId)!;
  return {
    id: `ls-${topic.id}`,
    topicId: topic.id,
    chapterId: topic.chapterId,
    subjectId: topic.subjectId,
    title: topic.title,
    slug: topic.slug,
    summary: `${topic.title} — study notes, examples and practice for LAT ${subject.name}.`,
    estMinutes: 8 + (index % 5) * 2,
    order: topic.order,
    published: true,
    blocks: buildBlocks(topic.subjectId, subject.name, chapter?.title ?? '', topic.title),
  };
});

export function getLessonsByTopic(topicId: string): Lesson[] {
  return lessons.filter((l) => l.topicId === topicId).sort((a, b) => a.order - b.order);
}

export function getLessonsByChapter(chapterId: string): Lesson[] {
  return lessons.filter((l) => l.chapterId === chapterId).sort((a, b) => a.order - b.order);
}

export function getLessonsBySubject(subjectId: string): Lesson[] {
  return lessons.filter((l) => l.subjectId === subjectId);
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return lessons.find((l) => l.slug === slug);
}

/** Flattened, ordered list of lessons per subject for prev/next navigation. */
export function getOrderedSubjectLessons(subjectId: string): Lesson[] {
  const chs = getChaptersBySubject(subjectId);
  const out: Lesson[] = [];
  for (const ch of chs) out.push(...getLessonsByChapter(ch.id));
  return out;
}

export function getAdjacentLessons(lesson: Lesson): { prev?: Lesson; next?: Lesson } {
  const ordered = getOrderedSubjectLessons(lesson.subjectId);
  const i = ordered.findIndex((l) => l.id === lesson.id);
  return { prev: i > 0 ? ordered[i - 1] : undefined, next: i >= 0 && i < ordered.length - 1 ? ordered[i + 1] : undefined };
}
