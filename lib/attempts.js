import { supabase } from './supabase'

/** Shape returned by fetchAttempts / used by the dashboard. */
export function mapAttemptRow(row) {
  return {
    id: row.id,
    total: row.total,
    answered: row.answered,
    correct: row.correct,
    flagged: row.flagged,
    percent: row.score_percent,
    secondsUsed: row.seconds_used,
    bySystem: row.by_system || {},
    byDiscipline: row.by_discipline || {},
    finishedAt: row.finished_at,
    startedAt: row.started_at,
  }
}

export async function getSessionUser() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) return null
  return data.session?.user ?? null
}

/**
 * Save an attempt + its per-question answers to Supabase.
 * Returns the attempt id, or null when the user is not signed in.
 */
export async function saveAttemptToSupabase(attempt, answerRows = []) {
  if (!supabase) return null
  const user = await getSessionUser()
  if (!user) return null

  const { data: row, error } = await supabase
    .from('attempts')
    .insert({
      user_id: user.id,
      started_at: attempt.startedAt,
      finished_at: attempt.finishedAt,
      total: attempt.total,
      answered: attempt.answered,
      correct: attempt.correct,
      score_percent: attempt.percent,
      flagged: attempt.flagged,
      seconds_used: attempt.secondsUsed,
      mode: attempt.mode || 'block',
      by_system: attempt.bySystem,
      by_discipline: attempt.byDiscipline,
    })
    .select('id')
    .single()

  if (error) throw error

  if (answerRows.length > 0) {
    const { error: answersError } = await supabase.from('attempt_answers').insert(
      answerRows.map((a) => ({ ...a, attempt_id: row.id }))
    )
    if (answersError) throw answersError
  }

  return row.id
}

/**
 * All attempts for the signed-in user, newest first.
 * Returns null when not configured or not signed in (caller falls back to local).
 */
export async function fetchAttemptsFromSupabase() {
  if (!supabase) return null
  const user = await getSessionUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('attempts')
    .select('*')
    .order('finished_at', { ascending: false })
    .limit(50)

  if (error) throw error
  return (data || []).map(mapAttemptRow)
}
