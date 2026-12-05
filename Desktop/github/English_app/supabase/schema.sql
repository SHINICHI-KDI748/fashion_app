-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Users table (extends Supabase auth.users)
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text,
  created_at timestamp with time zone default now()
);

-- Sessions table
create table if not exists public.sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  skill_type text not null check (skill_type in ('speaking', 'listening')),
  mode_type text check (mode_type in ('opinion', 'small_talk', 'meeting', 'story')),
  scenario_type text check (scenario_type in ('business_meeting', 'small_talk', 'restaurant', 'workplace_daily')),
  youtube_url text,
  topic text not null,
  duration integer default 30,
  exam_track text,
  ai_mode boolean default true,   -- true: AI添削あり / false: 自己チェックモード
  completed boolean default false,
  created_at timestamp with time zone default now()
);

-- ai_mode カラムを既存テーブルに追加（schema再実行時のマイグレーション）
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'sessions'
      and column_name = 'ai_mode'
  ) then
    alter table public.sessions add column ai_mode boolean default true;
  end if;
end $$;

-- scenario_type カラムを既存テーブルに追加（マイグレーション）
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'sessions'
      and column_name = 'scenario_type'
  ) then
    alter table public.sessions add column scenario_type text
      check (scenario_type in ('business_meeting', 'small_talk', 'restaurant', 'workplace_daily'));
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'review_logs'
      and column_name = 'scenario_type'
  ) then
    alter table public.review_logs add column scenario_type text
      check (scenario_type in ('business_meeting', 'small_talk', 'restaurant', 'workplace_daily'));
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'review_logs'
      and column_name = 'skill_type'
  ) then
    alter table public.review_logs add column skill_type text
      check (skill_type in ('speaking', 'listening'));
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'sessions'
      and column_name = 'youtube_url'
  ) then
    alter table public.sessions add column youtube_url text;
  end if;
end $$;

-- Session steps table
create table if not exists public.session_steps (
  id uuid default uuid_generate_v4() primary key,
  session_id uuid references public.sessions(id) on delete cascade not null,
  step_number integer not null,
  step_type text not null,
  instruction_text text not null,
  user_response text,
  corrected_response text,
  useful_chunks_text text,
  created_at timestamp with time zone default now(),
  unique (session_id, step_number)
);

-- Mini tests table
create table if not exists public.mini_tests (
  id uuid default uuid_generate_v4() primary key,
  session_id uuid references public.sessions(id) on delete cascade not null,
  score integer not null,
  passed boolean not null,
  feedback_text text,
  created_at timestamp with time zone default now()
);

-- Review logs table
create table if not exists public.review_logs (
  id uuid default uuid_generate_v4() primary key,
  session_id uuid references public.sessions(id) on delete cascade not null,
  topic text not null,
  scenario_type text check (scenario_type in ('business_meeting', 'small_talk', 'restaurant', 'workplace_daily')),
  skill_type text check (skill_type in ('speaking', 'listening')),
  useful_chunks_text text,
  weak_point_text text,
  tomorrow_focus_text text,
  jp_note text,
  created_at timestamp with time zone default now()
);

-- Weak points table
create table if not exists public.weak_points (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  tag text not null,
  count integer default 1,
  updated_at timestamp with time zone default now(),
  unique (user_id, tag)
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.session_steps enable row level security;
alter table public.mini_tests enable row level security;
alter table public.review_logs enable row level security;
alter table public.weak_points enable row level security;

-- Users policies
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);
create policy "users_update_own" on public.users
  for update using (auth.uid() = id);
create policy "users_insert_own" on public.users
  for insert with check (auth.uid() = id);

-- Sessions policies
create policy "sessions_select_own" on public.sessions
  for select using (auth.uid() = user_id);
create policy "sessions_insert_own" on public.sessions
  for insert with check (auth.uid() = user_id);
create policy "sessions_update_own" on public.sessions
  for update using (auth.uid() = user_id);

-- Session steps policies
create policy "steps_select_own" on public.session_steps
  for select using (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );
create policy "steps_insert_own" on public.session_steps
  for insert with check (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );
create policy "steps_update_own" on public.session_steps
  for update using (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );

-- Mini tests policies
create policy "tests_select_own" on public.mini_tests
  for select using (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );
create policy "tests_insert_own" on public.mini_tests
  for insert with check (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );

-- Review logs policies
create policy "logs_select_own" on public.review_logs
  for select using (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );
create policy "logs_insert_own" on public.review_logs
  for insert with check (
    auth.uid() = (select user_id from public.sessions where id = session_id)
  );

-- Weak points policies
create policy "weak_select_own" on public.weak_points
  for select using (auth.uid() = user_id);
create policy "weak_insert_own" on public.weak_points
  for insert with check (auth.uid() = user_id);
create policy "weak_update_own" on public.weak_points
  for update using (auth.uid() = user_id);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Upsert weak point tag
create or replace function public.upsert_weak_point(p_user_id uuid, p_tag text)
returns void as $$
begin
  insert into public.weak_points (user_id, tag, count, updated_at)
  values (p_user_id, p_tag, 1, now())
  on conflict (user_id, tag)
  do update set count = weak_points.count + 1, updated_at = now();
end;
$$ language plpgsql security definer;
