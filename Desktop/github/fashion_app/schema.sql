-- STYLSCORE Supabase Schema
-- Run this in the Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- profiles: linked to Supabase auth.users
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  total_scores integer not null default 0,
  best_score integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_scored_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS: users can only read/update their own profile
alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- ============================================================
-- scores: AI analysis results
-- ============================================================
create table if not exists public.scores (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  overall_score integer not null check (overall_score between 0 and 100),
  grade text not null check (grade in ('S', 'A', 'B', 'C', 'D')),
  analysis jsonb not null,
  share_id uuid unique default uuid_generate_v4(),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- Indexes for leaderboard and share
create index if not exists scores_user_id_idx on public.scores(user_id);
create index if not exists scores_overall_score_idx on public.scores(overall_score desc);
create index if not exists scores_share_id_idx on public.scores(share_id);
create index if not exists scores_public_created_idx on public.scores(is_public, created_at desc);

-- RLS
alter table public.scores enable row level security;

create policy "scores_select_own" on public.scores
  for select using (auth.uid() = user_id or is_public = true);

create policy "scores_insert_own" on public.scores
  for insert with check (auth.uid() = user_id);

create policy "scores_update_own" on public.scores
  for update using (auth.uid() = user_id);

create policy "scores_delete_own" on public.scores
  for delete using (auth.uid() = user_id);

-- ============================================================
-- leaderboard view: top scores per user this week
-- ============================================================
create or replace view public.leaderboard as
select
  p.id as user_id,
  coalesce(p.display_name, 'ゲスト') as display_name,
  p.avatar_url,
  p.plan,
  max(s.overall_score) as best_score,
  count(s.id) as total_scores,
  p.current_streak,
  max(s.created_at) as last_scored_at
from public.profiles p
join public.scores s on s.user_id = p.id
where s.is_public = true
  and s.created_at > now() - interval '7 days'
group by p.id, p.display_name, p.avatar_url, p.plan, p.current_streak
order by best_score desc;

-- ============================================================
-- Function: auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Trigger: fires on every new auth.users row
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Function: update profile stats after score insert
-- ============================================================
create or replace function public.update_profile_stats()
returns trigger language plpgsql security definer as $$
declare
  v_last_date date;
  v_today date := current_date;
  v_streak integer;
begin
  -- Update total_scores and best_score
  update public.profiles
  set
    total_scores = total_scores + 1,
    best_score = greatest(best_score, new.overall_score),
    updated_at = now()
  where id = new.user_id;

  -- Update streak
  select last_scored_at::date into v_last_date
  from public.profiles where id = new.user_id;

  select current_streak into v_streak
  from public.profiles where id = new.user_id;

  if v_last_date is null or v_last_date < v_today - 1 then
    v_streak := 1;
  elsif v_last_date = v_today - 1 then
    v_streak := v_streak + 1;
  end if;

  update public.profiles
  set
    current_streak = v_streak,
    longest_streak = greatest(longest_streak, v_streak),
    last_scored_at = now()
  where id = new.user_id;

  return new;
end;
$$;

drop trigger if exists on_score_insert on public.scores;
create trigger on_score_insert
  after insert on public.scores
  for each row execute function public.update_profile_stats();

-- ============================================================
-- Done! Next steps:
-- 1. Add Supabase credentials to .env.local
-- 2. Set up Stripe product (¥980/month) and add keys to .env.local
-- 3. Deploy to Vercel: vercel deploy
-- ============================================================
