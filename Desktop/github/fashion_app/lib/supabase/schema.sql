-- Supabase schema for STYLSCORE
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (auto-created from auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  avatar_url text,
  created_at timestamptz default now()
);

-- Score entries
create table if not exists public.scores (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  analysis jsonb not null,
  image_url text,         -- Supabase Storage URL (optional)
  is_public boolean default false,
  share_id text unique default substr(md5(random()::text), 1, 8),
  created_at timestamptz default now()
);

-- Leaderboard view (public scores only)
create or replace view public.leaderboard as
  select
    s.id,
    s.share_id,
    s.overall_score,
    s.analysis->>'overallComment' as comment,
    s.analysis->'styleKeywords' as style_keywords,
    s.created_at,
    p.username,
    p.avatar_url
  from public.scores s
  left join public.profiles p on p.id = s.user_id
  where s.is_public = true
  order by s.overall_score desc, s.created_at desc
  limit 100;

-- RLS policies
alter table public.profiles enable row level security;
alter table public.scores enable row level security;

-- Profiles: users can read all, write own
create policy "Public profiles are viewable by everyone" on public.profiles
  for select using (true);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Scores: public scores readable by all, own scores full access
create policy "Public scores are viewable by everyone" on public.scores
  for select using (is_public = true or auth.uid() = user_id);

create policy "Authenticated users can insert scores" on public.scores
  for insert with check (auth.uid() = user_id);

create policy "Users can update own scores" on public.scores
  for update using (auth.uid() = user_id);

create policy "Users can delete own scores" on public.scores
  for delete using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Indexes
create index if not exists scores_overall_score_idx on public.scores(overall_score desc);
create index if not exists scores_share_id_idx on public.scores(share_id);
create index if not exists scores_user_id_idx on public.scores(user_id);
