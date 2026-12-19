import { scoreExam, percent } from './scoring'

const questions = [
  { id: 'q1', correct_answer: 'A', system_tag: 'Cardiovascular', discipline_tag: 'Cardiology' },
  { id: 'q2', correct_answer: 'B', system_tag: 'Cardiovascular', discipline_tag: 'Cardiology' },
  { id: 'q3', correct_answer: 'C', system_tag: 'Renal', subject: 'Nephrology' },
]

describe('scoreExam', () => {
  test('counts correct answers and groups by tag', () => {
    const r = scoreExam(questions, { q1: 'A', q2: 'D', q3: 'C' }, ['q2'])
    expect(r).toMatchObject({ total: 3, answered: 3, correct: 2, flagged: 1, percent: 67 })
    expect(r.bySystem.Cardiovascular).toEqual({ correct: 1, total: 2 })
    expect(r.byDiscipline.Nephrology).toEqual({ correct: 1, total: 1 })
  })

  test('unanswered questions count as incorrect', () => {
    const r = scoreExam(questions, { q1: 'A' })
    expect(r).toMatchObject({ answered: 1, correct: 1, percent: 33 })
  })

  test('percent handles empty totals', () => {
    expect(percent(0, 0)).toBe(0)
  })
})
