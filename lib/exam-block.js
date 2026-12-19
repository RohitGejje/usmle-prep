// Builds the question set for one exam block.
// Real exam pace: 40 questions in 75 minutes.

export const QUESTIONS_PER_BLOCK = 40
export const BLOCK_SECONDS = 75 * 60

/**
 * Pick a random block of questions from the full bank.
 * @param {Array} questions
 * @param {number} size
 * @param {() => number} rng  injectable for tests
 */
export function pickBlock(questions, size = QUESTIONS_PER_BLOCK, rng = Math.random) {
  const pool = [...questions]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
  }
  return pool.slice(0, Math.min(size, pool.length))
}
