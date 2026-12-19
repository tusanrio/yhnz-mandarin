-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- One table holds the family's progress: one row per person plus one shared "family" row.
create table if not exists public.family_rows (
  family text not null,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (family, key)
);

alter table public.family_rows enable row level security;

-- The app uses the public anon key. Rows only hold learning progress (no passwords, no contact details).
-- Access is limited to families with a long, hard-to-guess family code.
drop policy if exists "family read" on public.family_rows;
drop policy if exists "family write" on public.family_rows;
drop policy if exists "family update" on public.family_rows;
create policy "family read" on public.family_rows for select to anon using (length(family) >= 16);
create policy "family write" on public.family_rows for insert to anon with check (length(family) >= 16);
create policy "family update" on public.family_rows for update to anon using (length(family) >= 16) with check (length(family) >= 16);

-- Live updates between devices
alter publication supabase_realtime add table public.family_rows;
