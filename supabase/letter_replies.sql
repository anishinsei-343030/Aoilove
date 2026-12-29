-- Letter replies: public insert, owner-only read/delete.
-- Safe to re-run. Run in the Supabase SQL Editor, then close it.

create table if not exists public.letter_replies (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  created_at timestamptz not null default now(),
  constraint letter_replies_text_length check (char_length(text) between 1 and 1000)
);

alter table public.letter_replies enable row level security;

drop policy if exists "anon insert letter replies" on public.letter_replies;
create policy "anon insert letter replies" on public.letter_replies
  for insert to anon with check (char_length(text) between 1 and 1000);

create or replace function public.get_letter_replies_owner(p_pass text)
returns table(id uuid, text text, created_at timestamptz)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    raise insufficient_privilege using message = 'wrong passphrase';
  end if;
  return query
    select r.id, r.text, r.created_at
    from public.letter_replies r
    order by r.created_at asc;
end $$;

create or replace function public.delete_letter_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  delete from public.letter_replies where id = p_id;
  return found;
end $$;

revoke all on function public.get_letter_replies_owner(text) from public, anon;
revoke all on function public.delete_letter_reply_owner(uuid, text) from public, anon;
grant execute on function public.get_letter_replies_owner(text) to anon;
grant execute on function public.delete_letter_reply_owner(uuid, text) to anon;
