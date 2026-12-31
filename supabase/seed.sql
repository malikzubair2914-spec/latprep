-- ══════════════════════════════════════════════════════════════════
-- LATPrep — Seed data
-- Minimal, representative rows. The frontend ships a richer local seed
-- (src/lib/data/*) used when Supabase is not configured; this file mirrors
-- its shape so a live database behaves identically.
-- ══════════════════════════════════════════════════════════════════

-- Subjects (marks distribution is data, editable by admins)
insert into public.subjects (id, slug, name, name_urdu, marks, accent, icon, tagline, description, sort_order) values
  ('sub-eng',  'english',            'English',           null, 20, 'brand', 'Languages',    'Grammar, vocabulary & comprehension', 'Synonyms, antonyms, grammar, prepositions, tenses, sentence correction and comprehension.', 1),
  ('sub-gk',   'general-knowledge',  'General Knowledge', null, 20, 'gold',  'Globe2',       'World affairs & current events',      'World geography, capitals, international organisations, personalities, current affairs and science.', 2),
  ('sub-is',   'islamic-studies',    'Islamic Studies',   null, 10, 'pine',  'BookOpenText', 'Quran, Hadith & Seerah',              'Quran, Hadith, Seerah, pillars of Islam, Islamic history and the Ghazwat.', 3),
  ('sub-ps',   'pakistan-studies',   'Pakistan Studies',  null, 10, 'brand', 'Landmark',     'Movement, constitution & geography',  'Pakistan Movement, historical events, constitutional history, geography and personalities.', 4),
  ('sub-urdu', 'urdu',               'Urdu',              'اردو', 10, 'gold', 'PenLine',   'گرامر، الفاظ اور تصانیف',              'Urdu grammar, vocabulary, muhavarat, synonyms, antonyms and comprehension.', 5),
  ('sub-math', 'basic-mathematics',  'Basic Mathematics', null,  5, 'pine',  'Sigma',        'Arithmetic & basic algebra',          'Arithmetic, percentages, ratios, averages, fractions, algebra and geometry.', 6)
on conflict (id) do nothing;

-- Example chapter / topic / lesson (extend similarly for the full curriculum)
insert into public.chapters (id, subject_id, title, slug, summary, sort_order) values
  ('ch-eng-1', 'sub-eng', 'Vocabulary & Word Power', 'eng-vocabulary-word-power', 'Synonyms, antonyms, one-word substitutions and idioms.', 1)
on conflict (id) do nothing;

insert into public.topics (id, chapter_id, subject_id, title, slug, sort_order) values
  ('tp-ch-eng-1-1', 'ch-eng-1', 'sub-eng', 'Synonyms', 'ch-eng-1-synonyms', 1)
on conflict (id) do nothing;

insert into public.lessons (id, topic_id, chapter_id, subject_id, title, slug, summary, est_minutes, sort_order, blocks, published) values
  ('ls-tp-ch-eng-1-1', 'tp-ch-eng-1-1', 'ch-eng-1', 'sub-eng', 'Synonyms', 'ch-eng-1-synonyms',
   'Study notes and practice for LAT English synonyms.', 10, 1,
   '[{"type":"paragraph","text":"Synonyms are words with the same or nearly the same meaning."},{"type":"callout","tone":"tip","text":"Learn synonyms in families to recall them faster."}]'::jsonb,
   true)
on conflict (id) do nothing;

-- Example questions
insert into public.questions (id, subject_id, topic_id, chapter_id, difficulty, statement, options, correct_index, explanation) values
  ('q-eng-1', 'sub-eng', 'tp-ch-eng-1-1', 'ch-eng-1', 'easy',
   'Which word is the closest synonym of "abundant"?',
   '["Scarce","Plentiful","Hidden","Weak"]'::jsonb, 1, '"Abundant" means existing in large quantities, i.e. plentiful.'),
  ('q-math-1', 'sub-math', null, null, 'easy',
   'What is 15% of 200?',
   '["25","30","35","40"]'::jsonb, 1, '10% = 20, 5% = 10, so 15% = 30.')
on conflict (id) do nothing;

-- Badges
insert into public.badges (id, slug, name, description, icon, tier, requirement, threshold, metric) values
  ('bd-1', 'first-steps', 'First Steps', 'Attempt your first practice quiz.', 'Footprints', 'bronze', 'Attempt 10 questions', 10, 'questions_attempted'),
  ('bd-2', 'scholar', 'Scholar', 'Complete 25 lessons.', 'GraduationCap', 'gold', 'Complete 25 lessons', 25, 'lessons_completed'),
  ('bd-3', 'streak-7', 'Consistency', 'Maintain a 7-day streak.', 'Flame', 'gold', '7-day study streak', 7, 'streak_days')
on conflict (id) do nothing;

-- FAQ
insert into public.faqs (id, category, question, answer, sort_order) values
  ('fq-1', 'General', 'What is the LAT and who needs it?', 'The Law Admission Test is required for admission to LLB programmes at HEC-recognised universities in Pakistan.', 1)
on conflict (id) do nothing;

-- Settings
insert into public.settings (key, value) values
  ('brand', '{"name":"LATPrep","domain":"latprep.pk","tagline":"Free LAT Test Preparation"}'::jsonb),
  ('feature_flags', '{"premium":false,"turnstile":false,"payments":false}'::jsonb)
on conflict (key) do nothing;
