// USMLE Question Tagging System
// Automated classification of questions by system_tag, discipline_tag, and difficulty (Easy/Medium/Hard)
// Pure Node.js utilities — no React dependencies

const { createClient } = require("@supabase/supabase-js")

// Initialize Supabase client for database operations
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Standard USMLE system tags
const SYSTEM_TAGS = [
  "Cardiovascular",
  "Respiratory",
  "Gastrointestinal",
  "RenalUrology",
  "Endocrine",
  "Neurologic",
  "Musculoskeletal",
  "InfectiousDisease",
  "Psychiatry",
  "Pharmacology",
  "PopulationHealth",
  "Biostatistics",
  "Immunology",
  "Pathology",
]

// Standard discipline tags mapped by system tag
const DISCIPLINE_TAGS = {
  Cardiovascular: ["Cardiology", "CVDiagnosis", "InternalMedicine"],
  Respiratory: ["Pulmonology", "ThoracicSurgery", "InternalMedicine"],
  Gastrointestinal: ["Gastroenterology", "GISurgery", "InternalMedicine"],
  RenalUrology: ["Nephrology", "Urology", "InternalMedicine"],
  Endocrine: ["Endocrinology", "InternalMedicine"],
  Neurologic: ["Neurology", "Neurosurgery", "Psychiatry"],
  Musculoskeletal: ["Orthopedics", "Rheumatology", "PhysicalMedicine"],
  InfectiousDisease: ["ID", "InternalMedicine"],
  Endocrine: ["Endocrinology", "InternalMedicine"],
  Hematologic: ["Hematology", "InternalMedicine"],
  Pharmacology: ["Pharmacology"],
  Psychiatry: ["Psychiatry"],
  PopulationHealth: ["PublicHealth", "PreventiveMedicine"],
  Biostatistics: ["Biostatistics", "Epidemiology"],
  Immunology: ["Immunology", "Microbiology"],
  Pathology: ["Pathology"],
}

// Auto-tag a question based on stem content analysis
async function autoTagQuestion(stem) {
  const stemLower = stem.toLowerCase()
  const systemTag = detectSystemTag(stemLower)
  const disciplineTag = detectDisciplineTag(stemLower)
  const difficulty = classifyDifficulty(stemLower)

  return { systemTag, disciplineTag, difficulty }
}

// Detect system tag from question stem keywords
function detectSystemTag(stem) {
  const systemKeywords = {
    heart: "Cardiovascular",
    cardio: "Cardiovascular",
    bp: "Cardiovascular",
    pressure: "Cardiovascular",
    lung: "Respiratory",
    resp: "Respiratory",
    breathing: "Respiratory",
    stomach: "Gastrointestinal",
    gi: "Gastrointestinal",
    gut: "Gastrointestinal",
    kidney: "RenalUrology",
    renal: "RenalUrology",
    urine: "RenalUrology",
    endo: "Endocrine",
    hormone: "Endocrine",
    thyroid: "Endocrine",
    brain: "Neurologic",
    neuro: "Neurologic",
    nerve: "Neurologic",
    seizure: "Neurologic",
    MSK: "Musculoskeletal",
    ortho: "Musculoskeletal",
    joint: "Musculoskeletal",
    infection: "InfectiousDisease",
    bacteria: "InfectiousDisease",
    virus: "InfectiousDisease",
  }

  for (const [keyword, tag] of Object.entries(systemKeywords)) {
    if (stem.includes(keyword)) {
      return tag
    }
  }
  return "General"
}

// Detect discipline tag from question stem keywords
function detectDisciplineTag(stem) {
  const disciplineKeywords = {
    cardiology: "Cardiology",
    cv: "Cardiology",
    pulm: "Pulmonology",
    gi: "Gastrointestinal",
    gastro: "Gastrointestinal",
    nephro: "RenalUrology",
    urology: "RenalUrology",
    endo: "Endocrine",
    neuro: "Neurologic",
    ortho: "Musculoskeletal",
    psycho: "Psychiatry",
    pharm: "Pharmacology",
  }

  for (const [keyword, tag] of Object.entries(disciplineKeywords)) {
    if (stem.includes(keyword)) {
      return tag
    }
  }
  return "InternalMedicine"
}

// Classify difficulty based on question stem phrases
function classifyDifficulty(stem) {
  const difficultyRules = {
    Easy: ["which of the following", "most likely", "classic presentation"],
    Medium: ["most appropriate", "initial treatment", "best next step"],
    Hard: ["least likely", "atypical presentation", "complex multi-step"],
  }

  for (const [difficulty, phrases] of Object.entries(difficultyRules)) {
    if (phrases.some((p) => stem.includes(p))) {
      return difficulty
    }
  }
  return "Medium"
}

// Batch tag unclassified questions from Supabase
async function batchTagUnclassified() {
  try {
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .or("system_tag.is.null,discipline_tag.is.null")

    if (error) throw error

    const tagged = []

    for (const question of data || []) {
      const { systemTag, disciplineTag, difficulty } = await autoTagQuestion(question.stem)

      const { error: updateError } = await supabase
        .from("questions")
        .update({
          system_tag: systemTag,
          discipline_tag: disciplineTag,
          difficulty: difficulty,
        })
        .eq("id", question.id)

      if (updateError) throw updateError

      tagged.push({
        id: question.id,
        systemTag,
        disciplineTag,
        difficulty,
        stemPreview: question.stem.substring(0, 50) + "...",
      })
    }

    console.log(`Tagged ${tagged.length} questions automatically`)
    return tagged
  } catch (err) {
    console.error("Batch tagging failed:", err)
    return []
  }
}

// Get tag metadata for UI/frontend
function getTagMetadata() {
  return {
    systemTags: SYSTEM_TAGS,
    disciplineTags: DISCIPLINE_TAGS,
    difficultyOptions: ["Easy", "Medium", "Hard"],
  }
}

module.exports = {
  autoTagQuestion,
  batchTagUnclassified,
  detectSystemTag,
  detectDisciplineTag,
  classifyDifficulty,
  getTagMetadata,
  SYSTEM_TAGS,
  DISCIPLINE_TAGS,
}
