-- Flow Capitals: database security rules
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Safe to run more than once. It replaces the old rules on these tables with the ones below.

begin;

-- 0. Wall post types (payout / eval certificate). Existing posts stay payouts. All amounts are in dollars. ---
alter table public.wall_posts add column if not exists post_type text not null default 'payout';
alter table public.wall_posts drop constraint if exists wall_posts_post_type_check;
alter table public.wall_posts add constraint wall_posts_post_type_check check (post_type in ('payout', 'certificate'));

-- Trade Log: optional account name per trade (added 2026-12-10).
alter table public.trades add column if not exists account text;

-- 1. Helper checks ------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create or replace function public.is_premium() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('premium', 'admin'))
$$;

-- 2. Members can never change their own role, device lock or email ------------
create or replace function public.protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is empty for the server (service key) and the SQL editor, so those can still change everything.
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.role := 'standard';
      new.active_session_token := null;
    else
      new.role := old.role;
      new.active_session_token := old.active_session_token;
      new.email := old.email;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns before insert or update on public.profiles
  for each row execute function public.protect_profile_columns();

-- 3 + 4. Replace the rules on each table. Tables that don't exist in your project are skipped.
do $$
declare
  t text;
  r record;
  rules jsonb := jsonb_build_object(
    'profiles', jsonb_build_array(
      $p$create policy "profiles_select" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin())$p$,
      $p$create policy "profiles_insert" on public.profiles for insert to authenticated with check (id = auth.uid())$p$,
      $p$create policy "profiles_update" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin())$p$,
      $p$create policy "profiles_delete" on public.profiles for delete to authenticated using (public.is_admin())$p$),
    'trades', jsonb_build_array(
      $p$create policy "trades_own" on public.trades for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())$p$,
      $p$create policy "trades_admin_read" on public.trades for select to authenticated using (public.is_admin())$p$),
    'monthly_recaps', jsonb_build_array(
      $p$create policy "recaps_own" on public.monthly_recaps for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())$p$),
    'lesson_progress', jsonb_build_array(
      $p$create policy "progress_own" on public.lesson_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())$p$),
    'wall_posts', jsonb_build_array(
      $p$create policy "wall_select" on public.wall_posts for select to authenticated using (is_public or user_id = auth.uid() or public.is_admin())$p$,
      $p$create policy "wall_insert" on public.wall_posts for insert to authenticated with check (user_id = auth.uid())$p$,
      $p$create policy "wall_update" on public.wall_posts for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin())$p$,
      $p$create policy "wall_delete" on public.wall_posts for delete to authenticated using (user_id = auth.uid() or public.is_admin())$p$),
    'courses', jsonb_build_array(
      $p$create policy "courses_read" on public.courses for select to authenticated using (public.is_premium())$p$,
      $p$create policy "courses_admin" on public.courses for all to authenticated using (public.is_admin()) with check (public.is_admin())$p$),
    'lessons', jsonb_build_array(
      $p$create policy "lessons_read" on public.lessons for select to authenticated using (public.is_premium())$p$,
      $p$create policy "lessons_admin" on public.lessons for all to authenticated using (public.is_admin()) with check (public.is_admin())$p$),
    'weekly_schedule', jsonb_build_array(
      $p$create policy "schedule_read" on public.weekly_schedule for select to authenticated using (true)$p$,
      $p$create policy "schedule_admin" on public.weekly_schedule for all to authenticated using (public.is_admin()) with check (public.is_admin())$p$)
  );
  stmt jsonb;
begin
  for t in select jsonb_object_keys(rules) loop
    if to_regclass('public.' || t) is null then
      raise notice 'Skipping %, table does not exist', t;
      continue;
    end if;
    for r in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', r.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
    for stmt in select jsonb_array_elements(rules -> t) loop
      execute stmt #>> '{}';
    end loop;
  end loop;
end $$;

-- Names and avatars only, so the Wall can show who posted without exposing emails.
create or replace view public.public_profiles as select id, full_name, avatar_url from public.profiles;
revoke all on public.public_profiles from anon;
grant select on public.public_profiles to authenticated;

-- 5. Storage ---------------------------------------------------------------------
update storage.buckets set public = false where id in ('trade-screenshots', 'course-videos');
update storage.buckets set public = true  where id in ('wall-screenshots', 'avatars');

do $$
declare r record;
begin
  for r in select policyname from pg_policies
           where schemaname = 'storage' and tablename = 'objects'
             and (coalesce(qual, '') || coalesce(with_check, '')) ~ '(trade-screenshots|wall-screenshots|avatars|course-videos)'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

-- Trade screenshots: private, each member only touches files in their own folder.
drop policy if exists "trade_shots_own" on storage.objects;
create policy "trade_shots_own" on storage.objects for all to authenticated
  using (bucket_id = 'trade-screenshots' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'trade-screenshots' and (storage.foldername(name))[1] = auth.uid()::text);

-- Wall screenshots and avatars: public to view, upload only into your own folder.
drop policy if exists "wall_shots_own" on storage.objects;
create policy "wall_shots_own" on storage.objects for all to authenticated
  using (bucket_id = 'wall-screenshots' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()))
  with check (bucket_id = 'wall-screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars_own" on storage.objects;
create policy "avatars_own" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Course videos: no direct access. Uploads go through the admin server route, viewing through /api/lesson-video.

-- 6. Admins ------------------------------------------------------------------------
update public.profiles set role = 'admin' where lower(email) = 'mauro.steenhoudt@gmail.com';
-- Oliwier:
update public.profiles set role = 'admin' where lower(email) = 'oliwierkowal@outlook.com';

commit;

-- ── Courses: two mentor paths (added 2026-12-10, additive) ──
-- courses.track: 'mauro' (quant for props) or 'oliwier' (ICT) approach, empty = shared core curriculum
alter table public.courses add column if not exists track text;
update public.courses set track = 'mauro' where title = 'Technical Lessons' and track is null and order_number = 1;
insert into public.courses (title, description, icon, order_number, track)
select 'Technical Lessons', 'Oliwier''s approach, based on ICT teachings.', 'I', 1, 'oliwier'
where not exists (select 1 from public.courses where track = 'oliwier');

-- ── Prop accounts (added 2026-12-10, additive) ──
-- Each member's own prop firm accounts. Members only ever see and change their own rows.
create table if not exists public.prop_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  firm text not null,
  size numeric,
  phase text default 'Phase 1',
  created_at timestamptz not null default now()
);
create index if not exists prop_accounts_user_idx on public.prop_accounts(user_id);
alter table public.prop_accounts enable row level security;
drop policy if exists "prop_accounts_own" on public.prop_accounts;
drop policy if exists "prop_accounts_read" on public.prop_accounts;
drop policy if exists "prop_accounts_write" on public.prop_accounts;
-- read: your own (admins can read all); add/change/remove: only your own
create policy "prop_accounts_read" on public.prop_accounts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "prop_accounts_write" on public.prop_accounts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.prop_accounts from anon;

-- ── Schedule: start time + time zone, and one-off special dates (added 2026-12-10, additive) ──
alter table public.weekly_schedule add column if not exists start_time text;
alter table public.weekly_schedule add column if not exists timezone text default 'Europe/Brussels';
create table if not exists public.schedule_overrides (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  session_type text not null default 'No Session',
  description text,
  start_time text,
  timezone text default 'Europe/Brussels',
  discord_url text,
  created_at timestamptz not null default now()
);
alter table public.schedule_overrides enable row level security;
drop policy if exists "overrides_read" on public.schedule_overrides;
drop policy if exists "overrides_admin" on public.schedule_overrides;
create policy "overrides_read" on public.schedule_overrides for select to authenticated using (true);
create policy "overrides_admin" on public.schedule_overrides for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.schedule_overrides from anon;
