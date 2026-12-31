-- ══════════════════════════════════════════════════════════════════
-- LATPrep — Supabase / PostgreSQL schema  (AUDITED)
-- Run order:  schema.sql  →  rls.sql  →  seed.sql   (see DEPLOYMENT.md)
--
-- Corrections vs. the original draft:
--   • Removed the uuid-ossp dependency; all UUIDs use gen_random_uuid()
--     (built into PostgreSQL ≥ 13 / pg_catalog, so it resolves even with
--     `set search_path = ''`).
--   • is_admin() / handle_new_user() now pin search_path and use fully
--     qualified names (security-definer hardening).
--   • Functions are created with CREATE OR REPLACE and triggers are dropped
--     before recreation → safe to re-run, never destructive.
--   • Added a role-escalation guard trigger.
--   • Added the secure question-bank API (see §7): answers (correct_index /
--     explanation) are NEVER exposed to anon/students by a plain table read.
--
-- Safe to re-run. No DROP TABLE / destructive statements.
-- ══════════════════════════════════════════════════════════════════

-- Extensions — pgcrypto kept (gen_random_uuid fallback for older engines).
create extension if not exists "pgcrypto";

-- ── updated_at helper ─────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ══════════════════════════════════════════════════════════════════
-- 1. PROFILES  (extends auth.users, holds the app-level role)
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text unique not null,
  full_name   text,
  role        text not null default 'student' check (role in ('student', 'admin', 'editor')),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- is_admin(): true for admin OR editor. Security-definer so RLS policies can
-- read profiles without recursive policy evaluation. search_path pinned.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role in ('admin', 'editor')
  );
$$;

-- Role-escalation guard: a non-admin may never change a role. auth.uid() is
-- NULL in the SQL editor / service context, which is intentionally allowed so
-- the very first administrator can be promoted (see DEPLOYMENT.md §4).
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Only administrators may change a user role';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_role_guard on public.profiles;
create trigger trg_profiles_role_guard
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- ══════════════════════════════════════════════════════════════════
-- 2. CONTENT: subjects & curriculum
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.subjects (
  id          text primary key,
  slug        text unique not null,
  name        text not null,
  name_urdu   text,
  marks       integer not null default 0,
  accent      text not null default 'brand',
  icon        text not null default 'BookOpen',
  tagline     text,
  description text,
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.chapters (
  id         text primary key,
  subject_id text not null references public.subjects (id) on delete cascade,
  title      text not null,
  slug       text unique not null,
  summary    text,
  sort_order integer not null default 0,
  published  boolean not null default true
);
create index if not exists idx_chapters_subject on public.chapters (subject_id);

create table if not exists public.topics (
  id         text primary key,
  chapter_id text not null references public.chapters (id) on delete cascade,
  subject_id text not null references public.subjects (id) on delete cascade,
  title      text not null,
  slug       text unique not null,
  sort_order integer not null default 0,
  published  boolean not null default true
);
create index if not exists idx_topics_chapter on public.topics (chapter_id);
create index if not exists idx_topics_subject on public.topics (subject_id);

create table if not exists public.lessons (
  id          text primary key,
  topic_id    text not null references public.topics (id) on delete cascade,
  chapter_id  text not null references public.chapters (id) on delete cascade,
  subject_id  text not null references public.subjects (id) on delete cascade,
  title       text not null,
  slug        text unique not null,
  summary     text,
  est_minutes integer not null default 10,
  sort_order  integer not null default 0,
  blocks      jsonb not null default '[]'::jsonb, -- LessonBlock[]
  pdf_url     text,
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists idx_lessons_topic on public.lessons (topic_id);
create index if not exists idx_lessons_chapter on public.lessons (chapter_id);
create index if not exists idx_lessons_subject on public.lessons (subject_id);

-- ══════════════════════════════════════════════════════════════════
-- 3. QUESTION BANK
--    ⚠ correct_index + explanation are SECRET. They are NOT readable
--      through this table by anon/students — RLS blocks it and the only
--      way to obtain an answer is the audited functions in §7.
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.questions (
  id             text primary key,
  subject_id     text not null references public.subjects (id) on delete cascade,
  chapter_id     text references public.chapters (id) on delete set null,
  topic_id       text references public.topics (id) on delete set null,
  difficulty     text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  statement      text not null,
  statement_urdu text,
  options        jsonb not null, -- string[] (4)
  correct_index  integer not null check (correct_index between 0 and 3),
  explanation    text,
  lesson_slug    text,
  source         text,
  year           integer,
  published      boolean not null default true,
  created_at     timestamptz not null default now()
);
create index if not exists idx_questions_subject on public.questions (subject_id);
create index if not exists idx_questions_topic on public.questions (topic_id);
create index if not exists idx_questions_difficulty on public.questions (difficulty);

-- ══════════════════════════════════════════════════════════════════
-- 4. ASSESSMENTS
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.past_papers (
  id               text primary key,
  title            text not null,
  year             integer not null,
  session          text not null check (session in ('Annual', 'Supplementary', 'Mock', 'Sample')),
  board            text,
  question_count   integer not null default 0,
  duration_minutes integer not null default 100,
  question_ids     jsonb not null default '[]'::jsonb,
  description      text,
  published        boolean not null default true
);

create table if not exists public.mock_exams (
  id               text primary key,
  slug             text unique not null,
  title            text not null,
  description      text,
  duration_minutes integer not null default 100,
  total_marks      integer not null default 75,
  question_ids     jsonb not null default '[]'::jsonb,
  blueprint        jsonb not null default '[]'::jsonb,
  published        boolean not null default true
);

create table if not exists public.weekend_challenges (
  id               text primary key,
  title            text not null,
  week_start       date not null,
  week_end         date not null,
  duration_minutes integer not null default 30,
  question_ids     jsonb not null default '[]'::jsonb,
  description      text,
  prize            text,
  published        boolean not null default true
);

-- ══════════════════════════════════════════════════════════════════
-- 5. WRITTEN PREPARATION
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.essays (
  id           text primary key,
  slug         text unique not null,
  title        text not null,
  title_urdu   text,
  category     text,
  language     text not null default 'English' check (language in ('English', 'Urdu')),
  level        text not null default 'Basic' check (level in ('Basic', 'Intermediate', 'Advanced')),
  read_minutes integer not null default 6,
  outline      jsonb not null default '[]'::jsonb,
  introduction text,
  sections     jsonb not null default '[]'::jsonb,
  conclusion   text,
  model_answer text,
  published    boolean not null default true
);

create table if not exists public.personal_statements (
  id           text primary key,
  slug         text unique not null,
  title        text not null,
  focus        text,
  read_minutes integer not null default 5,
  word_count   integer not null default 400,
  framework    jsonb not null default '[]'::jsonb,
  sample       text,
  tips         jsonb not null default '[]'::jsonb,
  published    boolean not null default true
);

-- ══════════════════════════════════════════════════════════════════
-- 6. MARKETING / CMS
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.lat_updates (
  id           text primary key,
  slug         text unique not null,
  title        text not null,
  category     text not null default 'Announcement',
  published_at date not null default current_date,
  pinned       boolean not null default false,
  excerpt      text,
  body         jsonb not null default '[]'::jsonb,
  published    boolean not null default true
);

create table if not exists public.faqs (
  id         text primary key,
  category   text not null default 'General',
  question   text not null,
  answer     text not null,
  sort_order integer not null default 0,
  published  boolean not null default true
);

create table if not exists public.announcements (
  id     text primary key,
  text   text not null,
  href   text,
  tone   text default 'info' check (tone in ('info', 'success', 'warning')),
  active boolean not null default true
);

create table if not exists public.site_stats (
  id          text primary key,
  label       text not null,
  value       text not null,
  placeholder boolean not null default true,
  sort_order  integer not null default 0
);

-- plans / badges have NO `published` column by design (see rls.sql).
create table if not exists public.plans (
  id        text primary key,
  name      text not null,
  price     text not null,
  period    text,
  highlight boolean not null default false,
  features  jsonb not null default '[]'::jsonb,
  cta       text,
  href      text
);

create table if not exists public.site_pages (
  id               text primary key,
  slug             text unique not null,
  title            text not null,
  meta_description text,
  body             jsonb not null default '[]'::jsonb,
  updated_at       timestamptz not null default now()
);

drop trigger if exists trg_site_pages_updated_at on public.site_pages;
create trigger trg_site_pages_updated_at
  before update on public.site_pages
  for each row execute function public.set_updated_at();

-- ══════════════════════════════════════════════════════════════════
-- 7. GAMIFICATION + USER STATE
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.badges (
  id          text primary key,
  slug        text unique not null,
  name        text not null,
  description text,
  icon        text,
  tier        text not null default 'bronze' check (tier in ('bronze', 'silver', 'gold', 'platinum')),
  requirement text,
  threshold   integer not null default 0,
  metric      text not null
);

create table if not exists public.user_progress (
  user_id                 uuid primary key references auth.users (id) on delete cascade,
  completed_lesson_ids    jsonb not null default '[]'::jsonb,
  bookmarked_lesson_ids   jsonb not null default '[]'::jsonb,
  bookmarked_question_ids jsonb not null default '[]'::jsonb,
  revision_queue          jsonb not null default '[]'::jsonb,
  last_lesson_slug        text,
  streak_days             integer not null default 0,
  last_active_date        date,
  earned_badge_ids        jsonb not null default '[]'::jsonb,
  updated_at              timestamptz not null default now()
);

drop trigger if exists trg_user_progress_updated_at on public.user_progress;
create trigger trg_user_progress_updated_at
  before update on public.user_progress
  for each row execute function public.set_updated_at();

-- ══════════════════════════════════════════════════════════════════
-- 8. ATTEMPTS & ANALYTICS
--    question_ids is new: it lets the DB know which questions belong to an
--    in-progress exam, so answer keys can be withheld until submission.
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.attempts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  mode             text not null,
  title            text,
  reference_id     text,
  config           jsonb not null default '{}'::jsonb,
  question_ids     jsonb not null default '[]'::jsonb,
  score            integer not null default 0,
  total            integer not null default 0,
  duration_seconds integer not null default 0,
  completed        boolean not null default false,
  started_at       timestamptz not null default now(),
  finished_at      timestamptz
);
-- Add the column for pre-existing installs (idempotent, non-destructive).
alter table public.attempts add column if not exists question_ids jsonb not null default '[]'::jsonb;
create index if not exists idx_attempts_user on public.attempts (user_id, started_at desc);
create index if not exists idx_attempts_active on public.attempts (user_id, completed);

create table if not exists public.attempt_answers (
  id                 bigint generated always as identity primary key,
  attempt_id         uuid not null references public.attempts (id) on delete cascade,
  question_id        text not null,
  selected_index     integer,
  is_correct         boolean,
  flagged            boolean not null default false,
  time_spent_seconds integer not null default 0
);
create index if not exists idx_attempt_answers_attempt on public.attempt_answers (attempt_id);

-- ══════════════════════════════════════════════════════════════════
-- 9. COMMERCE / SUPPORT
-- ══════════════════════════════════════════════════════════════════
create table if not exists public.payments (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users (id) on delete set null,
  plan_id      text references public.plans (id),
  amount       numeric(10, 2),
  method       text,
  reference_no text,
  status       text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  verified_by  uuid references auth.users (id),
  created_at   timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  subject    text,
  message    text not null,
  status     text not null default 'new' check (status in ('new', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists idx_enquiries_status on public.contact_enquiries (status, created_at desc);

create table if not exists public.settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_settings_updated_at on public.settings;
create trigger trg_settings_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ══════════════════════════════════════════════════════════════════
-- 10. SIGNUP PROVISIONING
-- ══════════════════════════════════════════════════════════════════
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'student'
  )
  on conflict (id) do nothing;

  insert into public.user_progress (user_id) values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ══════════════════════════════════════════════════════════════════
-- 11. SECURE QUESTION-BANK API
--     All functions are SECURITY DEFINER with a pinned empty search_path
--     and fully-qualified identifiers. Grants are explicit.
-- ══════════════════════════════════════════════════════════════════

-- 11a. Safe projection: NEVER returns correct_index / explanation.
create or replace function public.get_practice_questions(
  p_subject_ids  text[] default null,
  p_chapter_ids  text[] default null,
  p_topic_ids    text[] default null,
  p_difficulties text[] default null,
  p_limit        integer default 50
)
returns table (
  id text, subject_id text, chapter_id text, topic_id text, difficulty text,
  statement text, statement_urdu text, options jsonb, lesson_slug text,
  source text, year integer
)
language sql
security definer
stable
set search_path = ''
as $$
  select q.id, q.subject_id, q.chapter_id, q.topic_id, q.difficulty,
         q.statement, q.statement_urdu, q.options, q.lesson_slug,
         q.source, q.year
  from public.questions q
  where q.published = true
    and (p_subject_ids  is null or q.subject_id = any (p_subject_ids))
    and (p_chapter_ids  is null or q.chapter_id = any (p_chapter_ids))
    and (p_topic_ids    is null or q.topic_id   = any (p_topic_ids))
    and (p_difficulties is null or q.difficulty = any (p_difficulties))
  order by q.id
  limit greatest(1, least(coalesce(p_limit, 50), 200));
$$;

-- 11b. Safe projection for a specific id list (mock/past-paper/revision).
create or replace function public.get_questions_by_ids(p_ids text[])
returns table (
  id text, subject_id text, chapter_id text, topic_id text, difficulty text,
  statement text, statement_urdu text, options jsonb, lesson_slug text,
  source text, year integer
)
language sql
security definer
stable
set search_path = ''
as $$
  select q.id, q.subject_id, q.chapter_id, q.topic_id, q.difficulty,
         q.statement, q.statement_urdu, q.options, q.lesson_slug,
         q.source, q.year
  from public.questions q
  where q.published = true and q.id = any (p_ids);
$$;

-- 11c. Instant feedback for PRACTICE mode (reveals ONE question's answer).
--      Refuses while the caller has an in-progress exam that contains this
--      question, so mock/past-paper keys stay hidden until submission.
create or replace function public.check_answer(
  p_question_id    text,
  p_selected_index integer
)
returns table (is_correct boolean, correct_index integer, explanation text)
language sql
security definer
stable
set search_path = ''
as $$
  select (q.correct_index = p_selected_index), q.correct_index, q.explanation
  from public.questions q
  where q.id = p_question_id
    and q.published = true
    and not exists (
      select 1
      from public.attempts a
      where a.user_id = (select auth.uid())
        and a.completed = false
        and a.mode in ('mock', 'past-paper', 'weekend')
        and a.question_ids ? p_question_id
    )
  limit 1;
$$;

-- 11d. Start an attempt → returns the attempt id and the SAFE question payload.
create or replace function public.start_attempt(
  p_mode       text,
  p_title      text,
  p_reference_id text,
  p_config     jsonb,
  p_question_ids text[],
  p_duration_seconds integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user    uuid := (select auth.uid());
  v_attempt uuid;
  v_payload jsonb;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  insert into public.attempts (user_id, mode, title, reference_id, config, question_ids, duration_seconds)
  values (v_user, p_mode, p_title, p_reference_id, coalesce(p_config, '{}'::jsonb),
          to_jsonb(coalesce(p_question_ids, array[]::text[])), coalesce(p_duration_seconds, 0))
  returning id into v_attempt;

  select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb)
    into v_payload
  from public.get_questions_by_ids(p_question_ids) t;

  return jsonb_build_object('attemptId', v_attempt, 'questions', v_payload);
end;
$$;

-- 11e. Submit an attempt → server-side scoring + releases the answer key
--      (correct_index + explanation) for THAT attempt only.
create or replace function public.submit_attempt(
  p_attempt_id uuid,
  p_answers    jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user     uuid := (select auth.uid());
  v_score    integer := 0;
  v_total    integer := 0;
  v_solutions jsonb;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.attempts a
    where a.id = p_attempt_id and a.user_id = v_user
  ) then
    raise exception 'Attempt not found';
  end if;

  delete from public.attempt_answers where attempt_id = p_attempt_id;

  insert into public.attempt_answers
    (attempt_id, question_id, selected_index, is_correct, flagged, time_spent_seconds)
  select
    p_attempt_id,
    (a ->> 'questionId'),
    nullif(a ->> 'selectedIndex', '')::integer,
    (nullif(a ->> 'selectedIndex', '')::integer = q.correct_index),
    coalesce((a ->> 'flagged')::boolean, false),
    coalesce((a ->> 'timeSpentSeconds')::integer, 0)
  from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) as a
  join public.questions q on q.id = (a ->> 'questionId');

  select count(*), count(*) filter (where is_correct)
    into v_total, v_score
  from public.attempt_answers
  where attempt_id = p_attempt_id;

  update public.attempts
    set completed = true, finished_at = now(), score = v_score, total = v_total
  where id = p_attempt_id;

  select coalesce(jsonb_agg(jsonb_build_object(
           'questionId', q.id,
           'correctIndex', q.correct_index,
           'explanation', q.explanation
         )), '[]'::jsonb)
    into v_solutions
  from public.questions q
  where q.id in (select question_id from public.attempt_answers where attempt_id = p_attempt_id);

  return jsonb_build_object('attemptId', p_attempt_id, 'score', v_score, 'total', v_total, 'solutions', v_solutions);
end;
$$;

-- 11f. Review a COMPLETED attempt (owner or admin).
create or replace function public.get_attempt_solutions(p_attempt_id uuid)
returns table (question_id text, correct_index integer, explanation text)
language sql
security definer
stable
set search_path = ''
as $$
  select q.id, q.correct_index, q.explanation
  from public.attempts a
  join public.attempt_answers aa on aa.attempt_id = a.id
  join public.questions q on q.id = aa.question_id
  where a.id = p_attempt_id
    and a.completed = true
    and (a.user_id = (select auth.uid()) or public.is_admin());
$$;

-- Explicit grants (functions are callable by signed-in users; the two safe
-- read functions are also callable anonymously so guest practice still works).
grant execute on function public.get_practice_questions(text[], text[], text[], text[], integer) to anon, authenticated;
grant execute on function public.get_questions_by_ids(text[]) to anon, authenticated;
grant execute on function public.check_answer(text, integer) to authenticated;
grant execute on function public.start_attempt(text, text, text, jsonb, text[], integer) to authenticated;
grant execute on function public.submit_attempt(uuid, jsonb) to authenticated;
grant execute on function public.get_attempt_solutions(uuid) to authenticated;
