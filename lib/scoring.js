const STORAGE_KEY = 'usmle-prep:attempts'

function bump(bucket, key, isCorrect) {
  const k = key || 'Untagged'
  if (!bucket[k]) bucket[k] = { correct: 0, total: 0 }
  bucket[k].total += 1
  if (isCorrect) bucket[k].correct += 1
}

export function percent(correct, total) {
  return total === 0 ? 0 : Math.round((correct / total) * 100)
}

// answers: { [questionId]: 'A' | 'B' | ... }. Unanswered questions count as incorrect.
export function scoreExam(questions, answers, flaggedIds = []) {
  const bySystem = {}
  const byDiscipline = {}
  let correct = 0
  let answered = 0
  for (const q of questions) {
    const picked = answers[q.id]
    if (picked) answered += 1
    const ok = picked === q.correct_answer
    if (ok) correct += 1
    bump(bySystem, q.system_tag, ok)
    bump(byDiscipline, q.discipline_tag || q.subject, ok)
  }
  return {
    total: questions.length,
    answered,
    correct,
    flagged: flaggedIds.length,
    percent: percent(correct, questions.length),
    bySystem,
    byDiscipline,
  }
}

export function loadAttempts() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (_) {
    return []
  }
}

export function saveAttempt(attempt) {
  try {
    const all = loadAttempts()
    all.unshift(attempt)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 50)))
  } catch (_) {
    /* storage unavailable (private mode etc.) - results just won't persist */
  }
}
