-- Run in the Supabase SQL Editor. Safe to re-run.
-- Adds a server-side passphrase check so the /manage door
-- rejects wrong phrases instead of opening anyway.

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