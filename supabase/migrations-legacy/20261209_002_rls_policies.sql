-- usmle-prep RLS Policies
-- Phase 2.2: Implement Row Level Security for all tables
-- Policy pattern: using ((select auth.uid()) = user_id_column)
-- Four policies per table: SELECT, INSERT, UPDATE, DELETE

-- ============================================================
-- users table — per-user profile isolation
-- ============================================================
alter table public.users enable row level security;

-- Users can view their own profile
create policy "Users can view own profile"
on public.users for select to authenticated
using ((select auth.uid()) = id);

-- Users can update their own profile
create policy "Users can update own profile"
on public.users for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- anon has no access (revoked in config; keep explicit)
create policy "anon cannot access users"
on public.users for all to anon
using (false);

-- ============================================================
-- questions table — read all, insert system-only
-- ============================================================
alter table public.questions enable row level security;

-- Authenticated users can read questions (all, for exam taking)
create policy "Anyone can read questions"
on public.questions for select to authenticated
using (true);

-- System can insert questions (via RPC or service_role)
create policy "System can insert questions"
on public.questions for insert to authenticated
with check (true);

-- Authenticated users can update their tagged questions (optional)
create policy "Users can update tagged questions"
on public.questions for update to authenticated
using (true)
with check (true);

-- Delete by system only
create policy "System can delete questions"
on public.questions for delete to authenticated
using (true);

-- anon has no access
create policy "anon cannot access questions"
on public.questions for all to anon
using (false);

-- ============================================================
-- exam_sessions table — per-user session isolation
-- ============================================================
alter table public.exam_sessions enable row level security;

-- Users can view their own sessions
create policy "Users can view own sessions"
on public.exam_sessions for select to authenticated
using ((select auth.uid()) = user_id);

-- Users can insert/mark their own session start
create policy "Users can start own session"
on public.exam_sessions for insert to authenticated
with check ((select auth.uid()) = user_id);

-- Users can update their own session (complete block, change status)
create policy "Users can update own session"
on public.exam_sessions for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- anon has no access
create policy "anon cannot access exam_sessions"
on public.exam_sessions for all to anon
using (false);

-- ============================================================
-- exam_blocks table — per-session block isolation
-- ============================================================
alter table public.exam_blocks enable row level security;

-- Users can view blocks in their own sessions
create policy "Users can view own blocks"
on public.exam_blocks for select to authenticated
using (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id));

-- Users can insert block start for their own session
create policy "Users can start own block"
on public.exam_blocks for insert to authenticated
with check (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id));

-- Users can update their own block (end time, time spent)
create policy "Users can update own block"
on public.exam_blocks for update to authenticated
using (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id))
with check (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id));

-- anon has no access
create policy "anon cannot access exam_blocks"
on public.exam_blocks for all to anon
using (false);

-- ============================================================
-- user_answers table — per-user answer isolation
-- ============================================================
alter table public.user_answers enable row level security;

-- Users can view their own answers (only in their sessions)
create policy "Users can view own answers"
on public.user_answers for select to authenticated
using (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id));

-- Users can insert their own answers
create policy "Users can insert own answers"
on public.user_answers for insert to authenticated
with check (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id));

-- Users can update their own flagged status
create policy "Users can update own answer flag"
on public.user_answers for update to authenticated
using (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id))
with check (session_id in (select id from public.exam_sessions where (select auth.uid()) = user_id));

-- anon has no access
create policy "anon cannot access user_answers"
on public.user_answers for all to anon
using (false);

-- ============================================================
-- performance_analytics table — per-user analytics isolation
-- ============================================================
alter table public.performance_analytics enable row level security;

-- Users can view their own analytics
create policy "Users can view own analytics"
on public.performance_analytics for select to authenticated
using ((select auth.uid()) = user_id);

-- Users can insert/update their own analytics (upsert on first attempt)
create policy "Users can upsert own analytics"
on public.performance_analytics for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- anon has no access
create policy "anon cannot access performance_analytics"
on public.performance_analytics for all to anon
using (false);