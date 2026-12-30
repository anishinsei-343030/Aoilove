-- Wish identity (Google sign-in). Run after wishes.sql.
-- Goal: signed-in users can publish wishes that include who wished; anonymous cloud inserts are disabled.
-- Safe to re-run.

alter table public.wishes
  add column if not exists user_id uuid references auth.users(id),
  add column if not exists user_name text;

-- Signed-in users can insert their own wish (identity attached).
drop policy if exists "anon insert wishes" on public.wishes;
drop policy if exists "authenticated insert wishes" on public.wishes;
create policy "authenticated insert wishes" on public.wishes
  for insert to authenticated
  with check (
    char_length(text) between 1 and 300
    and user_id = auth.uid()
  );

-- Public read stays (wishes are shown in the app).
drop policy if exists "anon read wishes" on public.wishes;
drop policy if exists "public read wishes" on public.wishes;
create policy "public read wishes" on public.wishes
  for select to anon, authenticated using (true);

-- Optional: let a signed-in user read back their own row details (already covered by public read).
