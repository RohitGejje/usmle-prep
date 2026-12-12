-- usmle-prep Database Schema Migration
-- Phase 2.1: Design database schema for USMLE Mock Test Platform
-- Reference: PROJECT_STATE.md planned schema

-- ============================================================
-- 1. users table — authenticated user profiles
-- ============================================================
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  password_hash text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================
-- 2. questions table — question bank from NBME forms
-- ============================================================
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  stem text not null,
  lead_in text,
  options jsonb not null default '[]',
  answer text not null,
  explanation text,
  system_tag text,
  discipline_tag text,
  difficulty text check (difficulty in ('Easy', 'Medium', 'Hard')),
  source text,
  nbme_form text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================
-- 3. exam_sessions table — 7-block exam sessions
-- ============================================================
create table if not exists public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  form_id text,
  started_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone,
  current_block integer default 1,
  block_start_time timestamp with time zone,
  status text check (status in ('in_progress', 'completed', 'aborted')) default 'in_progress'
);

-- ============================================================
-- 4. exam_blocks table — individual 40-question blocks
-- ============================================================
create table if not exists public.exam_blocks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.exam_sessions(id) on delete cascade not null,
  block_number integer not null,
  questions jsonb not null default '[]',
  started_at timestamp with time zone,
  ended_at timestamp with time zone,
  time_spnt_seconds integer not null default 0
);

-- ============================================================
-- 5. user_answers table — per-answer tracking
-- ============================================================
create table if not exists public.user_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.exam_sessions(id) on delete cascade not null,
  block_id uuid references public.exam_blocks(id) on delete cascade not null,
  question_id uuid references public.questions(id) on delete cascade not null,
  selected_option text not null,
  is_correct boolean not null default false,
  time_spent_seconds integer not null default 0,
  flagged boolean not null default false
);

-- ============================================================
-- 6. performance_analytics table — per-user stats by system/discipline
-- ============================================================
create table if not exists public.performance_analytics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  system_tag text not null,
  discipline_tag text not null,
  correct integer not null default 0,
  total integer not null default 0,
  avg_time_seconds integer not null default 0,
  last_attempted timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================
-- Indexes for RLS policy performance
-- ==========================================================--
create index if not exists idx_users_id on public.users using btree (id);
create index if not exists idx_questions_system_tag on public.questions using btree (system_tag);
create index if not exists idx_questions_discipline_tag on public.questions using btree (discipline_tag);
create index if not exists idx_exam_sessions_user_id on public.exam_sessions using btree (user_id);
create index if not exists idx_exam_blocks_session_id on public.exam_blocks using btree (session_id);
create index if not exists idx_user_answers_session_id on public.user_answers using btree (session_id);
create index if not exists idx_user_answers_question_id on public.user_answers using btree (question_id);
create index if not exists idx_performance_analytics_user_id on public.performance_analytics using btree (user_id);
create index if not exists idx_performance_analytics_system_tag on public.performance_analytics using btree (system_tag);
create index if not exists idx_performance_analytics_discipline_tag on public.performance_analytics using btree (discipline_tag);

comment on table public.users is 'Authenticated user profiles — RLS: users can only access their own row (auth.uid() = id)';
comment on table public.questions is 'Question bank from NBME forms — RLS: authenticated users can read all questions (published/available); insert by system only';
comment on table public.exam_sessions is '7-block exam sessions — RLS: users can only access their own sessions (auth.uid() = user_id)';
comment on table public.exam_blocks is 'Individual 40-question blocks — RLS: users can only access blocks in their own sessions';
comment on table public.user_answers is 'Per-answer tracking — RLS: users can only access their own answers (session_id in their sessions)';
comment on table public.performance_analytics is 'Per-user analytics by system/discipline — RLS: users can only access their own analytics (auth.uid() = user_id)';