-- Wishes: public insert/read, owner-only delete.
-- Safe to re-run. Run in the Supabase SQL Editor, then close it.

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  created_at timestamptz not null default now(),
  constraint wishes_text_length check (char_length(text) between 1 and 300)
);

alter table public.wishes enable row level security;

drop policy if exists "anon read wishes" on public.wishes;
create policy "anon read wishes" on public.wishes
  for select to anon using (true);

drop policy if exists "anon insert wishes" on public.wishes;
create policy "anon insert wishes" on public.wishes
  for insert to anon with check (char_length(text) between 1 and 300);

create or replace function public.delete_wish_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  delete from public.wishes where id = p_id;
  return found;
end $$;

revoke all on function public.delete_wish_owner(uuid, text) from public, anon;
grant execute on function public.delete_wish_owner(uuid, text) to anon;
