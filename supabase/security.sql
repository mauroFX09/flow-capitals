-- Flow Capitals: database security rules
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Safe to run more than once. It replaces the old rules on these tables with the ones below.

begin;

-- 0. Wall post types (payout / eval certificate). Existing posts stay payouts. All amounts are in dollars. ---
alter table public.wall_posts add column if not exists post_type text not null default 'payout';
alter table public.wall_posts drop constraint if exists wall_posts_post_type_check;
alter table public.wall_posts add constraint wall_posts_post_type_check check (post_type in ('payout', 'certificate'));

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

-- 3. Remove all old rules on these tables -------------------------------------
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('profiles','trades','monthly_recaps','lesson_progress','wall_posts','courses','lessons','weekly_schedule')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.profiles        enable row level security;
alter table public.trades          enable row level security;
alter table public.monthly_recaps  enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.wall_posts      enable row level security;
alter table public.courses         enable row level security;
alter table public.lessons         enable row level security;
alter table public.weekly_schedule enable row level security;

-- 4. New rules -----------------------------------------------------------------
-- Profiles: you see and edit your own; admins see and edit all.
create policy "profiles_select" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles_insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles_update" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "profiles_delete" on public.profiles for delete to authenticated using (public.is_admin());

-- Names and avatars only, so the Wall can show who posted without exposing emails.
create or replace view public.public_profiles as select id, full_name, avatar_url from public.profiles;
revoke all on public.public_profiles from anon;
grant select on public.public_profiles to authenticated;

-- Journal data: only your own. Admins can read for support.
create policy "trades_own" on public.trades for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "trades_admin_read" on public.trades for select to authenticated using (public.is_admin());
create policy "recaps_own" on public.monthly_recaps for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "progress_own" on public.lesson_progress for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Wall: public posts for every member, your own posts always; admins moderate.
create policy "wall_select" on public.wall_posts for select to authenticated using (is_public or user_id = auth.uid() or public.is_admin());
create policy "wall_insert" on public.wall_posts for insert to authenticated with check (user_id = auth.uid());
create policy "wall_update" on public.wall_posts for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
create policy "wall_delete" on public.wall_posts for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- Courses and lessons: Premium and admins only. Only admins edit.
create policy "courses_read" on public.courses for select to authenticated using (public.is_premium());
create policy "courses_admin" on public.courses for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "lessons_read" on public.lessons for select to authenticated using (public.is_premium());
create policy "lessons_admin" on public.lessons for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Weekly schedule: every member reads, admins edit.
create policy "schedule_read" on public.weekly_schedule for select to authenticated using (true);
create policy "schedule_admin" on public.weekly_schedule for all to authenticated using (public.is_admin()) with check (public.is_admin());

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
create policy "trade_shots_own" on storage.objects for all to authenticated
  using (bucket_id = 'trade-screenshots' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'trade-screenshots' and (storage.foldername(name))[1] = auth.uid()::text);

-- Wall screenshots and avatars: public to view, upload only into your own folder.
create policy "wall_shots_own" on storage.objects for all to authenticated
  using (bucket_id = 'wall-screenshots' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()))
  with check (bucket_id = 'wall-screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_own" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Course videos: no direct access. Uploads go through the admin server route, viewing through /api/lesson-video.

-- 6. Admins ------------------------------------------------------------------------
update public.profiles set role = 'admin' where lower(email) = 'mauro.steenhoudt@gmail.com';
-- Oliwier: put his login email between the quotes, then remove the two dashes at the start of the next line.
-- update public.profiles set role = 'admin' where lower(email) = 'OLIWIER_EMAIL_HERE';

commit;
