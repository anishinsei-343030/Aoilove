-- One-time complete setup for wishes, wish replies, owner archive, letter replies and diagnostics.
-- Safe to re-run. Run in the Supabase SQL Editor, then close it.
-- Requires the owner passphrase to be set in public.admin_config (key = 'wish_passphrase').

create extension if not exists pgcrypto;

-- Owner passphrase check (used by every owner RPC below).
create table if not exists public.admin_config (
  key text primary key,
  value_hash text not null
);

create or replace function public.verify_owner_passphrase(p_pass text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  select value_hash into v_hash
  from public.admin_config
  where key = 'wish_passphrase';
  return v_hash is not null and crypt(trim(p_pass), v_hash) = v_hash;
end $$;

-- ---------- Wishes: Google-signed-in only, sender name hidden from visitors ----------

alter table public.wishes
  add column if not exists user_id uuid references auth.users(id),
  add column if not exists user_name text,
  add column if not exists archived_at timestamptz;

alter table public.wishes enable row level security;
alter table public.wishes replica identity full;

drop policy if exists "anon read wishes" on public.wishes;
drop policy if exists "public read wishes" on public.wishes;
drop policy if exists "authenticated read wishes" on public.wishes;
create policy "authenticated read wishes" on public.wishes
  for select to authenticated using (archived_at is null);

drop policy if exists "anon insert wishes" on public.wishes;
drop policy if exists "authenticated insert wishes" on public.wishes;
create policy "authenticated insert wishes" on public.wishes
  for insert to authenticated
  with check (
    char_length(text) between 1 and 300
    and user_id = auth.uid()
    and archived_at is null
  );

-- Visitors can read wish text only; user_id / user_name / archived_at stay owner-only.
revoke all on public.wishes from anon, authenticated;
grant select (id, text, created_at, user_name) on public.wishes to authenticated;
grant insert (id, text, created_at, user_id, user_name) on public.wishes to authenticated;

-- ---------- Wish replies: signed-in read, owner-only write ----------

create table if not exists public.wish_replies (
  id uuid primary key default gen_random_uuid(),
  wish_id uuid not null references public.wishes(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint wish_replies_text_length check (char_length(text) between 1 and 1000)
);

alter table public.wish_replies enable row level security;
alter table public.wish_replies replica identity full;

drop policy if exists "authenticated read wish replies" on public.wish_replies;
create policy "authenticated read wish replies" on public.wish_replies
  for select to authenticated using (archived_at is null);

revoke all on public.wish_replies from anon, authenticated;
grant select (id, wish_id, text, created_at) on public.wish_replies to authenticated;

-- ---------- Letter replies ----------

create table if not exists public.letter_replies (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint letter_replies_text_length check (char_length(text) between 1 and 1000)
);

alter table public.letter_replies enable row level security;

drop policy if exists "anon insert letter replies" on public.letter_replies;
create policy "anon insert letter replies" on public.letter_replies
  for insert to anon with check (char_length(text) between 1 and 1000);

-- ---------- Diagnostics ----------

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

-- ---------- Owner-only RPCs (all guarded by the owner passphrase) ----------

create or replace function public.get_wishes_owner(p_pass text)
returns table(id uuid, text text, created_at timestamptz, user_name text, archived_at timestamptz)
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    raise insufficient_privilege using message = 'wrong passphrase';
  end if;
  return query
    select w.id, w.text, w.created_at, w.user_name, w.archived_at
    from public.wishes w order by w.created_at desc;
end $$;

create or replace function public.archive_wish_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
declare v_found boolean;
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  update public.wishes set archived_at = now()
    where id = p_id and archived_at is null;
  v_found := found;
  update public.wish_replies set archived_at = now()
    where wish_id = p_id and archived_at is null;
  return v_found;
end $$;

create or replace function public.restore_wish_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  update public.wishes set archived_at = null
    where id = p_id and archived_at is not null;
  return found;
end $$;

create or replace function public.purge_wish_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  delete from public.wishes where id = p_id;
  return found;
end $$;

-- Legacy names kept as archive (never a silent permanent delete).
create or replace function public.delete_wish_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  return public.archive_wish_owner(p_id, p_pass);
end $$;

create or replace function public.get_wish_replies_owner(p_pass text)
returns table(id uuid, wish_id uuid, text text, created_at timestamptz, archived_at timestamptz)
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    raise insufficient_privilege using message = 'wrong passphrase';
  end if;
  return query
    select r.id, r.wish_id, r.text, r.created_at, r.archived_at
    from public.wish_replies r order by r.created_at asc;
end $$;

create or replace function public.send_wish_reply_owner(p_wish_id uuid, p_text text, p_pass text)
returns uuid
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_id uuid;
  v_trim text := trim(p_text);
begin
  if not public.verify_owner_passphrase(p_pass) then
    raise insufficient_privilege using message = 'wrong passphrase';
  end if;
  if v_trim is null or char_length(v_trim) not between 1 and 1000 then
    raise exception 'reply must be 1..1000 characters';
  end if;
  if not exists (select 1 from public.wishes w where w.id = p_wish_id and w.archived_at is null) then
    raise exception 'wish not found';
  end if;
  insert into public.wish_replies (wish_id, text) values (p_wish_id, v_trim)
    returning id into v_id;
  return v_id;
end $$;

create or replace function public.archive_wish_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  update public.wish_replies set archived_at = now()
    where id = p_id and archived_at is null;
  return found;
end $$;

create or replace function public.restore_wish_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
declare v_wish_archived boolean;
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  select (w.archived_at is not null) into v_wish_archived
    from public.wish_replies r join public.wishes w on w.id = r.wish_id
    where r.id = p_id;
  if coalesce(v_wish_archived, true) then
    return false;
  end if;
  update public.wish_replies set archived_at = null
    where id = p_id and archived_at is not null;
  return found;
end $$;

create or replace function public.purge_wish_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  delete from public.wish_replies where id = p_id;
  return found;
end $$;

create or replace function public.get_letter_replies_owner(p_pass text)
returns table(id uuid, text text, created_at timestamptz, archived_at timestamptz)
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    raise insufficient_privilege using message = 'wrong passphrase';
  end if;
  return query
    select r.id, r.text, r.created_at, r.archived_at
    from public.letter_replies r order by r.created_at asc;
end $$;

create or replace function public.archive_letter_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  update public.letter_replies set archived_at = now()
    where id = p_id and archived_at is null;
  return found;
end $$;

create or replace function public.restore_letter_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  update public.letter_replies set archived_at = null
    where id = p_id and archived_at is not null;
  return found;
end $$;

create or replace function public.purge_letter_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.verify_owner_passphrase(p_pass) then
    return false;
  end if;
  delete from public.letter_replies where id = p_id;
  return found;
end $$;

create or replace function public.delete_letter_reply_owner(p_id uuid, p_pass text)
returns boolean
language plpgsql security definer set search_path = public, extensions
as $$
begin
  return public.archive_letter_reply_owner(p_id, p_pass);
end $$;

create or replace function public.get_diagnostics_owner(p_pass text, p_limit integer default 50)
returns table(id uuid, kind text, note text, sw text, created_at timestamptz)
language plpgsql security definer set search_path = public, extensions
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
    from public.diagnostics d order by d.created_at desc limit v_limit;
end $$;

-- Every owner RPC runs as definer and is callable by the anon client with the passphrase.
revoke all on function public.verify_owner_passphrase(text) from public, anon, authenticated;
grant execute on function public.verify_owner_passphrase(text) to anon, authenticated;

revoke all on function public.get_wishes_owner(text) from public, anon, authenticated;
grant execute on function public.get_wishes_owner(text) to anon;

revoke all on function public.archive_wish_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.archive_wish_owner(uuid, text) to anon;
revoke all on function public.restore_wish_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.restore_wish_owner(uuid, text) to anon;
revoke all on function public.purge_wish_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.purge_wish_owner(uuid, text) to anon;
revoke all on function public.delete_wish_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.delete_wish_owner(uuid, text) to anon;

revoke all on function public.get_wish_replies_owner(text) from public, anon, authenticated;
grant execute on function public.get_wish_replies_owner(text) to anon;
revoke all on function public.send_wish_reply_owner(uuid, text, text) from public, anon, authenticated;
grant execute on function public.send_wish_reply_owner(uuid, text, text) to anon;
revoke all on function public.archive_wish_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.archive_wish_reply_owner(uuid, text) to anon;
revoke all on function public.restore_wish_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.restore_wish_reply_owner(uuid, text) to anon;
revoke all on function public.purge_wish_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.purge_wish_reply_owner(uuid, text) to anon;

revoke all on function public.get_letter_replies_owner(text) from public, anon, authenticated;
grant execute on function public.get_letter_replies_owner(text) to anon;
revoke all on function public.archive_letter_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.archive_letter_reply_owner(uuid, text) to anon;
revoke all on function public.restore_letter_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.restore_letter_reply_owner(uuid, text) to anon;
revoke all on function public.purge_letter_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.purge_letter_reply_owner(uuid, text) to anon;
revoke all on function public.delete_letter_reply_owner(uuid, text) from public, anon, authenticated;
grant execute on function public.delete_letter_reply_owner(uuid, text) to anon;

revoke all on function public.get_diagnostics_owner(text, integer) from public, anon, authenticated;
grant execute on function public.get_diagnostics_owner(text, integer) to anon;
