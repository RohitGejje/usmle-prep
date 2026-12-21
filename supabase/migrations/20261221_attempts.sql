-- USMLE Prep — cross-device exam history
-- Tables: attempts (one row per finished block) + attempt_answers (one row per question)
-- RLS: each user only sees / writes their own rows (auth.uid() = user_id).

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz not null default now(),
  total integer not null default 0,
  answered integer not null default 0,
  correct integer not null default 0,
  score_percent integer not null default 0,
  flagged integer not null default 0,
  seconds_used integer not null default 0,
  mode text not null default 'block',
  by_system jsonb not null default '{}'::jsonb,
  by_discipline jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists attempts_user_finished_idx on public.attempts (user_id, finished_at desc);

create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id text not null,
  position integer not null default 0,
  selected text,
  is_correct boolean not null default false,
  time_spent_seconds integer not null default 0,
  flagged boolean not null default false,
  note text
);

create index if not exists attempt_answers_attempt_idx on public.attempt_answers (attempt_id, position);
create index if not exists attempt_answers_question_idx on public.attempt_answers (question_id);

alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;

grant select, insert, update, delete on public.attempts to authenticated;
grant select, insert, update, delete on public.attempt_answers to authenticated;

create policy attempts_owner_all on public.attempts
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy attempt_answers_owner_all on public.attempt_answers
  for all to authenticated
  using (
    exists (select 1 from public.attempts a where a.id = attempt_answers.attempt_id and a.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.attempts a where a.id = attempt_answers.attempt_id and a.user_id = auth.uid())
  );
