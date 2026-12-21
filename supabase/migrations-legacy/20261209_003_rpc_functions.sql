-- usmle-prep RPC Functions
-- Phase 2.3: Create RPC functions for scoring, analytics, session recovery
-- Reference: PROJECT_STATE.md planned RPCs

-- ============================================================
-- score_exam — Calculate score for a completed exam session
-- ============================================================
create or replace function public.score_exam(
  p_session_id uuid
)
returns table (
  session_id uuid,
  user_id uuid,
  total_questions integer,
  correct integer,
  percentage numeric(5,2),
  system_tag text,
  discipline_tag text,
  time_spent_seconds integer
)
language sql
stable
as \$\$
begin
  return query
  select
    s.id as session_id,
    s.user_id as user_id,
    count(q.id) as total_questions,
    count(a.id) filter (where a.is_correct = true) as correct,
    round(
      100.0 * count(a.id) filter (where a.is_correct = true) / nullif(count(q.id), 0)
    , 2) as percentage,
    coalesce(qt.system_tag, 'Ungraded') as system_tag,
    coalesce(qt.discipline_tag, 'Ungraded') as discipline_tag,
    sum(b.time_spent_seconds) as time_spent_seconds
  from public.exam_sessions s
  join public.exam_blocks b on b.session_id = s.id
  join public.user_answers a on a.block_id = b.id
  join public.questions q on q.id = a.question_id
  left join (
    select
      q.id,
      q.system_tag,
      q.discipline_tag
    from public.questions q
    group by q.id, q.system_tag, q.discipline_tag
  ) qt on qt.id = q.id
  where s.id = p_session_id
  group by s.id, s.user_id, system_tag, discipline_tag;
end;
\$\$;

-- ============================================================
-- percentile_calc — Calculate percentile rank for a score
-- ============================================================
create or replace function public.percentile_calc(
  p_user_id uuid,
  p_system_tag text default null
)
returns table (
  percentile numeric(5,2),
  rank_position integer,
  total_takers integer
)
language sql
stable
as \$\$\
begin
  return query
  select
    round(
      100.0 * (
        select count(*) from public.performance_analytics
        where (system_tag is null or system_tag = p_system_tag)
          and correct * 1.0 / total > (select correct * 1.0 / total from public.performance_analytics where user_id = p_user_id)
      )
    , 2) as percentile,
    rank() over (
      order by (select correct * 1.0 / total from public.performance_analytics where user_id = p_user_id) desc
    ) as rank_position,
    count(*) as total_takers
  from public.performance_analytics;
end;
\$\$;

-- ============================================================
-- get_analytics_by_system — Analytics aggregated by system/discipline
-- ============================================================
create or replace function public.get_analytics_by_system(
  p_user_id uuid
)
returns table (
  system_tag text,
  discipline_tag text,
  total_questions integer,
  correct integer,
  percentage numeric(5,2),
  avg_time_seconds numeric(10,2)
)
language sql
stable
as \$\$
begin
  return query
  select
    coalesce(pa.system_tag, 'Overall') as system_tag,
    coalesce(pa.discipline_tag, 'Overall') as discipline_tag,
    sum(pa.total) as total_questions,
    sum(pa.correct) as correct,
    round(
      100.0 * sum(pa.correct) / nullif(sum(pa.total), 0)
    , 2) as percentage,
    round(coalesce(sum(pa.avg_time_seconds)::numeric, 0), 2) as avg_time_seconds
  from public.performance_analytics pa
  where pa.user_id = p_user_id
  group by rollup (pa.system_tag, pa.discipline_tag)
  order by system_tag nulls last, discipline_tag nulls last;
end;
\$\$;

-- ============================================================
-- session_recover — Recover session state on refresh
-- Returns: current block, block start time, session status, remaining time
-- ============================================================
create or replace function public.session_recover(
  p_user_id uuid,
  p_session_id uuid default null
)
returns table (
  session_id uuid,
  current_block integer,
  block_start_time timestamp with time zone,
  status text,
  time_elapsed_seconds integer,
  time_remaining_seconds integer,
  should_recover boolean
)
language sql
stable
as \$\$
begin
  return query
  select
    s.id as session_id,
    s.current_block as current_block,
    s.block_start_time as block_start_time,
    s.status as status,
    extract(epoch from (now() - s.block_start_time))::integer as time_elapsed_seconds,
    case
      when s.status = 'in_progress'
        and (select extract(epoch from interval '75 minutes'))::integer
        > extract(epoch from (now() - s.block_start_time))::integer
      then (extract(epoch from interval '75 minutes')::integer
        - extract(epoch from (now() - s.block_start_time))::integer)
      else 0
    end as time_remaining_seconds,
    case
      when s.status = 'in_progress'
        and (select extract(epoch from interval '75 minutes'))::integer
        > extract(epoch from (now() - s.block_start_time))::integer
      then true
      else false
    end as should_recover
  from public.exam_sessions s
  where s.user_id = p_user_id
    and (p_session_id is null or s.id = p_session_id)
  limit 1;
end;
\$\$;

-- ============================================================
-- get_user_score_history — Get user's score history across sessions
-- ============================================================
create or replace function public.get_user_score_history(
  p_user_id uuid
)
returns table (
  session_id uuid,
  started_at timestamp with time zone,
  completed_at timestamp with time zone,
  percentage numeric(5,2),
  system_tag text,
  discipline_tag text
)
language sql
stable
as \$\$
begin
  return query
  select
    s.id as session_id,
    s.started_at as started_at,
    s.completed_at as completed_at,
    round(
      100.0 * count(a.id) filter (where a.is_correct = true) / nullif(count(q.id), 0)
    , 2) as percentage,
    coalesce(qt.system_tag, 'Ungraded') as system_tag,
    coalesce(qt.discipline_tag, 'discipline_tag') as discipline_tag
  from public.exam_sessions s
  join public.exam_blocks b on b.session_id = s.id
  join public.user_answers a on a.block_id = b.id
  join public.questions q on q.id = a.question_id
  left join (
    select id, system_tag, discipline_tag from public.questions group by id, system_tag, discipline_tag
  ) qt on qt.id = q.id
  where s.user_id = p_user_id
  group by s.id, s.started_at, s.completed_at, system_tag, discipline_tag
  order by s.started_at desc;
end;
\$\$;