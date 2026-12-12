-- Contact form messages from the public site (flow-capitals.vercel.app/contact).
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
