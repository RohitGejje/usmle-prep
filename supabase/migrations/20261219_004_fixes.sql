-- Fixes found in review:
-- 1. exam_blocks.time_spnt_seconds was a typo; the RPC functions use time_spent_seconds.
-- 2. questions needs a stable external_id so seeding can upsert (ids in questions.jsonl are not UUIDs).
-- 3. options is an object ({"A": "...", ...}), not an array.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'exam_blocks' and column_name = 'time_spnt_seconds'
  ) then
    alter table public.exam_blocks rename column time_spnt_seconds to time_spent_seconds;
  end if;
end $$;

alter table public.questions add column if not exists external_id text;
create unique index if not exists questions_external_id_key on public.questions (external_id);
alter table public.questions alter column options set default '{}'::jsonb;
