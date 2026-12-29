-- Diagnostics: owner-only read, anon insert only.
-- Safe to re-run. Run in the Supabase SQL Editor, then close it.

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

create or replace function public.get_diagnostics_owner(p_pass text, p_limit integer default 50)
returns table(id uuid, kind text, note text, sw text, created_at timestamptz)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_limit integer;
begin
  if not public.verify_owner_passphrase(p_pass) then
    raise insufficient_privilege using message = 'wrong passphrase';
  end if;
  v_limit := greatest(1, least(coalesce(p_limit, 50), 200));
  return query
    select d.id, d.kind, d.note, d.sw, d.created_at
    from public.diagnostics d
    order by d.created_at desc
    limit v_limit;
end $$;

revoke all on function public.get_diagnostics_owner(text, integer) from public, anon;
grant execute on function public.get_diagnostics_owner(text, integer) to anon;
