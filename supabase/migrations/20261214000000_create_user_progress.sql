-- Applied to project vehxteqgrgmwwhqmossj on 2026-12-14 (via Supabase MCP). Kept here for reference.
create table public.user_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  app_version text,
  updated_at timestamptz not null default now()
);
alter table public.user_progress enable row level security;
revoke all on public.user_progress from anon;
grant select, insert, update, delete on public.user_progress to authenticated;
create policy "Learners read their own progress" on public.user_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Learners create their own progress" on public.user_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Learners update their own progress" on public.user_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Learners delete their own progress" on public.user_progress for delete to authenticated using ((select auth.uid()) = user_id);
create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;
create trigger user_progress_touch before update on public.user_progress for each row execute function public.touch_updated_at();
