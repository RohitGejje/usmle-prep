// USMLE Question Parser Utilities
// Supports JSON, CSV, and Markdown question bank imports
// Validates against Supabase questions table schema

const { createClient } = require("@supabase/supabase-js")

// Initialize Supabase client for schema validation
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Expected Supabase questions table schema
const QUESTION_SCHEMA = {
  id: "UUID PRIMARY KEY",
  question_number: "INTEGER",
  form_id: "TEXT",
  subject: "TEXT",
  stem: "TEXT NOT NULL",
  options: "JSONB",  // {A, B, C, D} or array
  correct_answer: "TEXT NOT NULL",
  explanation: "TEXT",
  system_tag: "TEXT",
  discipline_tag: "TEXT",
  difficulty: "TEXT",  // Easy/Medium/Hard
  source: "TEXT",  // NBME form ID
  nbme_form: "TEXT",
  created_at: "TIMESTAMPTZ DEFAULT now()",
}

// Valid option keys
const VALID_OPTION_KEYS = ["A", "B", "C", "D"]

// Parse JSON question format
function parseJSONQuestion(raw) {
  try {
    const q = JSON.parse(raw)
    const validated = {
      id: q.id || `generated-${Date.now()}`,
      question_number: q.question_number,
      form_id: q.form_id || "unknown",
      subject: q.subject || "",
      stem: q.stem || "",
      options: validateOptions(q.options),
      correct_answer: q.correct_answer || "",
      explanation: q.explanation || "",
      system_tag: q.system_tag || "",
      discipline_tag: q.discipline_tag || "",
      difficulty: q.difficulty || "Medium",
      source: q.source || "",
      nbme_form: q.nbme_form || q.form_id || "",
    }

    return { valid: true, data: validated, errors: [] }
  } catch (e) {
    return { valid: false, data: null, errors: [e.message] }
  }
}

// Parse CSV question format
function parseCSVQuestion(raw) {
  try {
    const lines = raw.trim().split("\n")
    if (lines.length < 8) {
      return { valid: false, data: null, errors: ["CSV must have at least 8 fields per question"] }
    }

    const parseLine = (line) => line.split(",").map((s) => s.trim())

    const [
      id,
      questionNumber,
      formId,
      subject,
      stem,
      optionsStr,
      correctAnswer,
      explanation,
      systemTag,
      disciplineTag,
      difficulty,
    ] = parseLine(lines[0])

    // Parse options from semicolon-separated A|B|C|D|explanation format
    const options = optionsStr.split(";").reduce((acc, opt) => {
      const [letter, text] = opt.split("|")
      if (letter && VALID_OPTION_KEYS.includes(letter)) {
        acc[letter] = text
      }
      return acc
    }, {})

    if (Object.keys(options).length < 4) {
      return {
        valid: false,
        data: null,
        errors: ["CSV question must have 4 options (A|B|C|D)"],
      }
    }

    const validated = {
      id: id || null,
      question_number: parseInt(questionNumber, 10),
      form_id: formId || "unknown",
      subject: subject || "",
      stem: stem || "",
      options: options,
      correct_answer: correctAnswer || "",
      explanation: explanation || "",
      system_tag: systemTag || "",
      discipline_tag: disciplineTag || "",
      difficulty: difficulty || "Medium",
      source: "",
      nbme_form: formId || "",
    }

    return { valid: true, data: validated, errors: [] }
  } catch (e) {
    return { valid: false, data: null, errors: [e.message] }
  }
}

// Parse Markdown question format
function parseMDQuestion(raw) {
  try {
    // Support YAML front matter + question body
    const frontMatterRegex = /^---\n([\s\S]*?)\n---/
    const match = raw.match(frontMatterRegex)

    let content = raw
    let metadata = {}

    if (match) {
      metadata = JSON.parse(match[1])
      content = raw.replace(frontMatterRegex, "").trim()
    }

    // Parse question fields from content (simple key:value pairs)
    const lines = content.split("\n")
    const fields = {}

    lines.forEach((line) => {
      const colonIdx = line.indexOf(":")
      if (colonIdx > 0) {
        const key = line.substring(0, colonIdx).trim().toLowerCase()
        const value = line.substring(colonIdx + 1).trim()
        fields[key] = value
      }
    })

    const options = {}
    VALID_OPTION_KEYS.forEach((key) => {
      if (fields[key]) options[key] = fields[key]
    })

    if (Object.keys(options).length < 4) {
      return {
        valid: false,
        data: null,
        errors: ["MD question must have 4 options (A, B, C, D)"],
      }
    }

    const validated = {
      id: metadata.id || `md-${Date.now()}`,
      question_number: metadata.question_number,
      form_id: metadata.form_id || "unknown",
      subject: metadata.subject || fields.subject || "",
      stem: fields.stem || "",
      options: options,
      correct_answer: fields.correct_answer || metadata.correct_answer || "",
      explanation: fields.explanation || metadata.explanation || "",
      system_tag: fields.system_tag || metadata.system_tag || "",
      discipline_tag: fields.discipline_tag || metadata.discipline_tag || "",
      difficulty: fields.difficulty || metadata.difficulty || "Medium",
      source: metadata.source || "",
      nbme_form: metadata.nbme_form || fields.nbme_form || "",
    }

    return { valid: true, data: validated, errors: [] }
  } catch (e) {
    return { valid: false, data: null, errors: [e.message] }
  }
}

// Validate options against schema
function validateOptions(options) {
  const validated = {}
  VALID_OPTION_KEYS.forEach((key) => {
    if (options[key]) {
      validated[key] = options[key]
    }
  })
  return validated
}

// Main import function — detects format and imports
async function importQuestions(fileContent, format) {
  let result

  switch (format) {
    case "json":
      result = parseJSONQuestion(fileContent)
      break
    case "csv":
      result = parseCSVQuestion(fileContent)
      break
    case "md":
      result = parseMDQuestion(fileContent)
      break
    default:
      return { valid: false, errors: [`Unsupported format: ${format}`] }
  }

  if (!result.valid) {
    return result
  }

  // Insert into Supabase
  const { data, error } = await supabase
    .from("questions")
    .insert([result.data])

  if (error) {
    return {
      valid: false,
      data: null,
      errors: [`Supabase insert error: ${error.message}`],
    }
  }

  return {
    valid: true,
    data: result.data,
    errors: [],
    supabaseResult: { error: error?.error, data: data },
  }
}

module.exports = {
  importQuestions,
  parseJSONQuestion,
  parseCSVQuestion,
  parseMDQuestion,
  QUESTION_SCHEMA,
  VALID_OPTION_KEYS,
}