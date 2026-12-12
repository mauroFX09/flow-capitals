-- Public site: Contact form messages + approved payouts on the website.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text not null default 'other',
  message text not null,
  handled boolean not null default false
);

alter table public.contact_messages enable row level security;

-- Only admins (Mauro + Oliwier) can read, mark or delete messages.
-- Visitors never touch the table directly: the site saves messages through /api/contact.
drop policy if exists "contact_admin" on public.contact_messages;
create policy "contact_admin" on public.contact_messages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ── Payout slideshow on the public site ──
-- A Wall post only appears on the website when an admin switches "Show on website" on in Admin → Wall.
alter table public.wall_posts add column if not exists on_website boolean not null default false;

-- Members can edit their own posts, but only admins may change on_website.
create or replace function public.protect_wall_on_website() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.on_website is distinct from old.on_website and not public.is_admin() then
    new.on_website := old.on_website;
  end if;
  return new;
end $$;

drop trigger if exists protect_wall_on_website on public.wall_posts;
create trigger protect_wall_on_website before update on public.wall_posts
  for each row execute function public.protect_wall_on_website();
