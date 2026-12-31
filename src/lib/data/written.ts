import type { Essay, PersonalStatement } from '@/lib/types';

/* ── Essay library ─────────────────────────────────────────────── */

export const essays: Essay[] = [
  {
    id: 'es-1',
    slug: 'why-i-want-to-study-law',
    title: 'Why I Want to Study Law',
    category: 'Motivation',
    language: 'English',
    level: 'Basic',
    readMinutes: 6,
    outline: [
      'Introduction — a personal moment that sparked interest in justice',
      'Body 1 — law as a tool for social change',
      'Body 2 — skills law develops (reasoning, advocacy, ethics)',
      'Body 3 — a concrete vision for the future',
      'Conclusion — reaffirm commitment',
    ],
    introduction:
      'Justice is not merely an ideal to be admired from a distance; it is a system that must be built, defended and improved. My desire to study law grew from witnessing how access to justice can transform a single life.',
    sections: [
      {
        heading: 'Law as a tool for social change',
        body: 'Every society is shaped by the rules it chooses to enforce. Studying law equips you to question those rules, to understand where they fail the vulnerable, and to draft better ones. For me, this is the most direct route to meaningful, durable change.',
      },
      {
        heading: 'The skills law develops',
        body: 'Legal education trains precision of thought. You learn to read carefully, argue fairly, weigh evidence and communicate persuasively — capabilities that are valuable in any profession but essential in the service of justice.',
      },
      {
        heading: 'A vision for the future',
        body: 'I hope to work at the intersection of legal aid and legal technology, making basic legal guidance accessible to people who cannot afford a lawyer.',
      },
    ],
    conclusion:
      'Studying law is, for me, a commitment rather than a career choice alone. It is the discipline through which I intend to make justice a lived reality for more people.',
    modelAnswer:
      'A strong opening: begin with a specific, sensory moment — a courtroom, a newspaper story, a family dispute — rather than a general statement. Then move to analysis. The best essays balance personal narrative with evidence of understanding: mention a specific area of law, a case or a reform you find compelling. Close with a forward-looking vision that is realistic and specific.',
  },
  {
    id: 'es-2',
    slug: 'rule-of-law-in-pakistan',
    title: 'The Rule of Law in Pakistan',
    category: 'Current Affairs',
    language: 'English',
    level: 'Intermediate',
    readMinutes: 8,
    outline: [
      'Definition of the rule of law',
      'Historical context in Pakistan',
      'Challenges: delays, access, accountability',
      'Judicial reforms and their impact',
      'Conclusion — the role of citizens',
    ],
    introduction:
      'The rule of law means that no one — citizen or official — stands above the law. In Pakistan, this principle is enshrined in the Constitution but its practical realisation remains a work in progress.',
    sections: [
      {
        heading: 'Definition and significance',
        body: 'The rule of law requires that laws be publicly known, equally applied and independently adjudicated. Without it, rights exist on paper alone.',
      },
      {
        heading: 'Challenges on the ground',
        body: 'Case backlogs, limited legal aid and uneven enforcement mean that access to justice often depends on income and geography. These gaps erode public confidence.',
      },
      {
        heading: 'Reform and hope',
        body: 'Digitisation of courts, alternative dispute resolution and legal-awareness programmes are promising steps. Reform succeeds when it is sustained and transparent.',
      },
    ],
    conclusion:
      'The rule of law is not the responsibility of the judiciary alone. Citizens who understand and assert their rights are the most reliable safeguard of it.',
  },
  {
    id: 'es-3',
    slug: 'adventures-of-a-student-life',
    title: 'Adventures of a Student Life',
    category: 'Descriptive',
    language: 'English',
    level: 'Basic',
    readMinutes: 5,
    outline: ['Introduction', 'Campus experiences', 'Friendships', 'Challenges', 'Conclusion'],
    introduction:
      'Student life is a brief, vivid chapter in which ideas, friendships and responsibilities first collide. Looking back, it is the small adventures that shape us most.',
    sections: [
      { heading: 'Learning beyond the syllabus', body: 'Debates, societies and late-night study circles taught me as much as any lecture.' },
      { heading: 'Friendship and resilience', body: 'Shared struggle forges trust. Friends became my first collaborators and my sharpest critics.' },
      { heading: 'Learning to fail', body: 'A failed test, handled honestly, is the cheapest lesson life offers.' },
    ],
    conclusion: 'Student life ends, but the habits it forms — curiosity, resilience and friendship — endure.',
  },
  {
    id: 'es-4',
    slug: 'ilam-ki-ahmiyat',
    title: 'علم کی اہمیت',
    titleUrdu: 'علم کی اہمیت',
    category: 'General',
    language: 'Urdu',
    level: 'Basic',
    readMinutes: 5,
    outline: ['تعارف', 'علم کا معاشرے پر اثر', 'دین اور علم', 'نتیجہ'],
    introduction: 'علم وہ روشنی ہے جو انسان کو اندھیروں سے نکال کر ترقی کی راہ پر گامزن کرتی ہے۔',
    sections: [
      { heading: 'علم اور معاشرہ', body: 'جو قومیں علم کو اپناتی ہیں وہ ترقی کرتی ہیں اور علم سے دور رہنے والی قومیں پسماندگی کا شکار ہوتی ہیں۔' },
      { heading: 'علم اور کردار', body: 'علم صرف معلومات نہیں بلکہ کردار سازی کا ذریعہ بھی ہے۔' },
    ],
    conclusion: 'لہٰذا علم کے حصول کو ہم اپنی اولین ترجیح بنائیں تاکہ ایک روشن مستقبل کی تعمیر ممکن ہو۔',
  },
];

/* ── Personal statements ───────────────────────────────────────── */

export const personalStatements: PersonalStatement[] = [
  {
    id: 'ps-1',
    slug: 'law-school-personal-statement-framework',
    title: 'The 5-Paragraph Personal Statement Framework',
    focus: 'Structure',
    readMinutes: 7,
    wordCount: 500,
    framework: [
      { step: 'Hook (60–80 words)', guidance: 'Open with a specific scene or question — not a dictionary definition. Make the reader want the second line.' },
      { step: 'Evidence of interest (100–120 words)', guidance: 'Show, don\'t tell. Mention a book, a case, a moot court or a legal-aid experience.' },
      { step: 'What you bring (100–120 words)', guidance: 'Connect your skills — research, debate, languages, leadership — to legal study.' },
      { step: 'Why this institution (60–80 words)', guidance: 'Reference a specific programme, faculty or clinic. Generic praise is obvious.' },
      { step: 'Forward-looking close (60–80 words)', guidance: 'State the lawyer you intend to become and the change you seek.' },
    ],
    sample:
      'The first time I read a judgment aloud in my school\'s debating hall, I realised that law is less about rules and more about people. That moment... [continue with a specific anecdote, then evidence of interest, skills, and a clear closing vision].',
    tips: [
      'Cut every adjective you would not defend in an interview.',
      'One idea per paragraph; the reader is skimming.',
      'Avoid the clichés "ever since I was a child" and "passion for justice".',
      'End with the future, not the past.',
    ],
  },
  {
    id: 'ps-2',
    slug: 'personal-statement-do-dont',
    title: "Personal Statement Do's & Don'ts",
    focus: 'Editing',
    readMinutes: 5,
    wordCount: 400,
    framework: [
      { step: 'Do be specific', guidance: 'Name the area of law, the case, the experience. Specificity signals authenticity.' },
      { step: "Don't summarise your CV", guidance: 'The form already lists your grades. The statement adds meaning, not repetition.' },
      { step: 'Do read it aloud', guidance: 'Awkward sentences reveal themselves when spoken.' },
      { step: "Don't exaggerate", guidance: 'Claims must be defensible at interview.' },
    ],
    sample: 'Weak: "I am passionate about law and want to help society." — Strong: "After assisting at a legal-aid clinic in Rawalpindi, I saw how a single correctly drafted notice ended a two-year property dispute."',
    tips: ['Aim for 85% substance, 15% style.', 'Use active voice.', 'Proofread for names and dates.', 'Ask one teacher and one non-lawyer to read it.'],
  },
];

export function getEssayBySlug(slug: string): Essay | undefined {
  return essays.find((e) => e.slug === slug);
}
export function getPersonalStatementBySlug(slug: string): PersonalStatement | undefined {
  return personalStatements.find((p) => p.slug === slug);
}
