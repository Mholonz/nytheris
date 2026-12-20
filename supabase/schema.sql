-- Execute in SQL Editor of a new Supabase project.
-- No service_role key is used by the browser. RLS isolates accounts.
create table if not exists public.nytheris_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  save jsonb not null,
  revision uuid not null
);
alter table public.nytheris_saves enable row level security;
revoke all on table public.nytheris_saves from anon;
grant select,insert,update on table public.nytheris_saves to authenticated;
create policy "read own save" on public.nytheris_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own save" on public.nytheris_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own save" on public.nytheris_saves
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
