// Seeds the Supabase `questions` table from questions.jsonl.
//   npm run db:seed              -> upsert into Supabase (needs .env.local)
//   node scripts/seed.js --dry-run -> validate only, no network
const path = require('path')
const { loadQuestions } = require('../lib/question-file')

try {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })
} catch (_) {
  /* dotenv optional: env vars may already be set */
}

function toRow(q) {
  return {
    external_id: q.id,
    stem: q.stem,
    lead_in: q.lead_in || null,
    options: q.options,
    answer: q.correct_answer,
    explanation: q.explanation || null,
    system_tag: q.system_tag || null,
    discipline_tag: q.discipline_tag || q.subject || null,
    difficulty: q.difficulty || null,
    source: 'questions.jsonl',
    nbme_form: q.form_id || null,
  }
}

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const { questions, errors } = loadQuestions(path.join(__dirname, '..', 'questions.jsonl'))

  if (errors.length) {
    console.error('questions.jsonl has problems:\n  ' + errors.join('\n  '))
    process.exit(1)
  }
  const rows = questions.map(toRow)
  console.log(`Validated ${rows.length} questions.`)
  if (dryRun) return

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
    process.exit(1)
  }
  const { createClient } = require('@supabase/supabase-js')
  const supabase = createClient(url, key)

  const { error } = await supabase.from('questions').upsert(rows, { onConflict: 'external_id' })
  if (error) {
    console.error('Upsert failed:', error.message)
    console.error('If this mentions external_id, run `npm run db:push` first (migration 004).')
    process.exit(1)
  }
  console.log(`Upserted ${rows.length} questions.`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
