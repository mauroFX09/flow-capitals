-- Flow Capitals: weekly calls (prep call + group call) and special dates
-- Added 2026-12-13. ADDITIVE ONLY: creates new things, deletes nothing.
-- Safe to run more than once. Run it in Supabase → SQL Editor → New query → Run.

-- 1. The two weekly calls. One row each: 'prep' (weekend prep call) and 'group' (Fri–Sun group call).
create table if not exists public.weekly_calls (
  kind text primary key check (kind in ('prep', 'group')),
  active boolean not null default false,   -- false = paused, members don't see it
  host text,                               -- 'Mauro' or 'Oliwier'
  day int check (day between 0 and 6),     -- 0 = Monday … 6 = Sunday
  start_time text,                         -- "19:00"
  timezone text default 'Europe/Brussels',
  description text,
  discord_url text,
  updated_at timestamptz not null default now()
);
insert into public.weekly_calls (kind, host, day, start_time)
values ('prep', 'Mauro', 6, '19:00'), ('group', 'Oliwier', 4, '19:00')
on conflict (kind) do nothing;

alter table public.weekly_calls enable row level security;
drop policy if exists "weekly_calls_read" on public.weekly_calls;
drop policy if exists "weekly_calls_admin" on public.weekly_calls;
create policy "weekly_calls_read" on public.weekly_calls for select to authenticated using (true);
create policy "weekly_calls_admin" on public.weekly_calls for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.weekly_calls from anon;

-- 2. Special dates (FOMC, holidays…). Same as in security.sql, repeated here in case that part was never run.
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
alter table public.schedule_overrides add column if not exists host text;
alter table public.schedule_overrides enable row level security;
drop policy if exists "overrides_read" on public.schedule_overrides;
drop policy if exists "overrides_admin" on public.schedule_overrides;
create policy "overrides_read" on public.schedule_overrides for select to authenticated using (true);
create policy "overrides_admin" on public.schedule_overrides for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke all on public.schedule_overrides from anon;
