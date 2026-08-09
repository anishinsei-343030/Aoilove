-- Diagnostics: self-reporting failure diary for For Aoi.
-- Run once in the Supabase SQL Editor, then close the editor.
-- Safe to re-run at any time.

create table if not exists public.diagnostics (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  note text,
  sw text,
  created_at timestamptz not null default now()
);

alter table public.diagnostics enable row level security;

drop policy if exists "anon insert diagnostics" on public.diagnostics;
create policy "anon insert diagnostics" on public.diagnostics
  for insert to anon with check (true);

drop policy if exists "anon read diagnostics" on public.diagnostics;
create policy "anon read diagnostics" on public.diagnostics
  for select to anon using (true);