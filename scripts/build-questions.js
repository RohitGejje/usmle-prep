// Converts questions.jsonl -> data/questions.json so the app can import it.
// Runs automatically before `npm run dev` and `npm run build`.
const fs = require('fs')
const path = require('path')
const { loadQuestions } = require('../lib/question-file')

const root = path.join(__dirname, '..')
const { questions, errors } = loadQuestions(path.join(root, 'questions.jsonl'))
if (errors.length) {
  console.error('questions.jsonl has problems:\n  ' + errors.join('\n  '))
  process.exit(1)
}
fs.mkdirSync(path.join(root, 'data'), { recursive: true })
fs.writeFileSync(path.join(root, 'data', 'questions.json'), JSON.stringify(questions, null, 2))
console.log(`Wrote data/questions.json (${questions.length} questions)`)
