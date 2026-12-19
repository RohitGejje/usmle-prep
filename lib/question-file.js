// Reads and validates questions.jsonl (one JSON question per line).
const fs = require('fs')

const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

function validateQuestion(q, line) {
  const errs = []
  const where = `line ${line} (${q && q.id ? q.id : 'no id'})`
  if (!q || typeof q !== 'object') return [`${where}: not an object`]
  if (!q.id) errs.push(`${where}: missing id`)
  if (!q.stem) errs.push(`${where}: missing stem`)
  if (!q.options || typeof q.options !== 'object' || Array.isArray(q.options) || Object.keys(q.options).length < 2) {
    errs.push(`${where}: options must be an object with at least 2 entries`)
  } else if (!(q.correct_answer in q.options)) {
    errs.push(`${where}: correct_answer "${q.correct_answer}" is not one of ${Object.keys(q.options).join(',')}`)
  }
  if (q.difficulty && !DIFFICULTIES.includes(q.difficulty)) {
    errs.push(`${where}: difficulty "${q.difficulty}" must be one of ${DIFFICULTIES.join('/')}`)
  }
  return errs
}

function loadQuestions(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  const questions = []
  const errors = []
  lines.forEach((text, i) => {
    if (!text.trim()) return
    try {
      const q = JSON.parse(text)
      const errs = validateQuestion(q, i + 1)
      if (errs.length) errors.push(...errs)
      else questions.push(q)
    } catch (e) {
      errors.push(`line ${i + 1}: invalid JSON (${e.message})`)
    }
  })
  return { questions, errors }
}

module.exports = { loadQuestions, validateQuestion, DIFFICULTIES }
