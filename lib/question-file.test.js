const path = require('path')
const { loadQuestions, validateQuestion } = require('./question-file')

test('questions.jsonl is valid', () => {
  const { questions, errors } = loadQuestions(path.join(__dirname, '..', 'questions.jsonl'))
  expect(errors).toEqual([])
  expect(questions.length).toBeGreaterThan(0)
})

test('validateQuestion flags a correct_answer that is not an option', () => {
  const errs = validateQuestion({ id: 'x', stem: 's', options: { A: '1', B: '2' }, correct_answer: 'C' }, 1)
  expect(errs.join()).toMatch(/correct_answer/)
})
