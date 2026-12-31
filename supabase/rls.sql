-- ══════════════════════════════════════════════════════════════════
-- LATPrep — Row Level Security policies  (AUDITED)
-- Run AFTER schema.sql. Safe to re-run: every policy is dropped before it is
-- (re)created, so you never get "policy already exists" errors.
--
-- Model: least privilege. Public = read published content only. Students =
-- their own rows only. Admins/editors = manage. Answers are NOT public.
-- ══════════════════════════════════════════════════════════════════

-- ── 1. Enable RLS everywhere ──────────────────────────────────────
alter table public.profiles            enable row level security;
alter table public.subjects            enable row level security;
alter table public.chapters            enable row level security;
alter table public.topics              enable row level security;
alter table public.lessons             enable row level security;
alter table public.questions           enable row level security;
alter table public.past_papers         enable row level security;
alter table public.mock_exams          enable row level security;
alter table public.weekend_challenges  enable row level security;
alter table public.essays              enable row level security;
alter table public.personal_statements enable row level security;
alter table public.lat_updates         enable row level security;
alter table public.faqs                enable row level security;
alter table public.announcements       enable row level security;
alter table public.site_stats          enable row level security;
alter table public.plans               enable row level security;
alter table public.site_pages          enable row level security;
alter table public.badges              enable row level security;
alter table public.user_progress       enable row level security;
alter table public.attempts            enable row level security;
alter table public.attempt_answers     enable row level security;
alter table public.payments            enable row level security;
alter table public.contact_enquiries   enable row level security;
alter table public.settings            enable row level security;

-- ── 2. Published content: public read (published only) + admin write ──
--    NOTE: `questions` is intentionally EXCLUDED — it holds answer keys.
do $$
declare t text;
begin
  foreach t in array array[
    'subjects','chapters','topics','lessons','past_papers',
    'mock_exams','weekend_challenges','essays','personal_statements',
    'lat_updates','faqs'
  ]
  loop
    execute format('drop policy if exists public_read on public.%I;', t);
    execute format(
      'create policy public_read on public.%I for select to anon, authenticated using (coalesce(published, true) = true);', t);

    execute format('drop policy if exists admin_write on public.%I;', t);
    execute format(
      'create policy admin_write on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin());', t);
  end loop;
end $$;

-- ── 3. Reference/CMS tables WITHOUT a `published` column: public read,
--       admin write (fixes the previous badges/plans bug). ──────────────
do $$
declare t text;
begin
  foreach t in array array[
    'announcements','site_stats','site_pages','settings','plans','badges'
  ]
  loop
    execute format('drop policy if exists public_read on public.%I;', t);
    execute format(
      'create policy public_read on public.%I for select to anon, authenticated using (true);', t);

    execute format('drop policy if exists admin_write on public.%I;', t);
    execute format(
      'create policy admin_write on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin());', t);
  end loop;
end $$;

-- ── 4. QUESTIONS — admin/editor ONLY. No anon/authenticated SELECT policy
--       exists, so a plain `select * from questions` returns ZERO rows to
--       students. Question data reaches clients solely through the audited
--       functions in schema.sql §11. ────────────────────────────────────
drop policy if exists questions_admin_all on public.questions;
create policy questions_admin_all on public.questions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ── 5. PROFILES ───────────────────────────────────────────────────
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

-- Students may edit their own profile but the row must remain role='student'.
-- The trg_profiles_role_guard trigger blocks the actual role change too.
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = 'student');

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- (Profile rows are created by the handle_new_user() trigger, so no INSERT
--  policy is needed — and none is granted, closing the self-signup hole.)

-- ── 6. USER_PROGRESS — strictly the owner (admins may read) ────────
drop policy if exists progress_owner_all on public.user_progress;
create policy progress_owner_all on public.user_progress
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists progress_admin_read on public.user_progress;
create policy progress_admin_read on public.user_progress
  for select to authenticated
  using (public.is_admin());

-- ── 7. ATTEMPTS — owner may READ; only the secure functions write rows
--       (no client INSERT/UPDATE policy → scores cannot be forged). ──
drop policy if exists attempts_owner_read on public.attempts;
create policy attempts_owner_read on public.attempts
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists attempts_admin_all on public.attempts;
create policy attempts_admin_all on public.attempts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ── 8. ATTEMPT_ANSWERS — owner may READ via their attempt; writes only
--       through submit_attempt(). Admin full access. ─────────────────
drop policy if exists answers_owner_read on public.attempt_answers;
create policy answers_owner_read on public.attempt_answers
  for select to authenticated
  using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_answers.attempt_id
        and a.user_id = (select auth.uid())
    )
  );

drop policy if exists answers_admin_all on public.attempt_answers;
create policy answers_admin_all on public.attempt_answers
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ── 9. PAYMENTS — owner read; admin manage. No public insert. ─────
drop policy if exists payments_owner_read on public.payments;
create policy payments_owner_read on public.payments
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists payments_admin_all on public.payments;
create policy payments_admin_all on public.payments
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ── 10. CONTACT ENQUIRIES — anyone may submit; ONLY admins may read. ─
drop policy if exists enquiries_public_insert on public.contact_enquiries;
create policy enquiries_public_insert on public.contact_enquiries
  for insert to anon, authenticated
  with check (true);

drop policy if exists enquiries_admin_select on public.contact_enquiries;
create policy enquiries_admin_select on public.contact_enquiries
  for select to authenticated
  using (public.is_admin());

drop policy if exists enquiries_admin_update on public.contact_enquiries;
create policy enquiries_admin_update on public.contact_enquiries
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists enquiries_admin_delete on public.contact_enquiries;
create policy enquiries_admin_delete on public.contact_enquiries
  for delete to authenticated
  using (public.is_admin());
