'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/header'
import BlockTimer from '@/components/BlockTimer'
import OptionManager from '@/components/OptionManager'
import ReviewGrid from '@/components/ReviewGrid'
import LabValuesModal from '@/components/LabValuesModal'
import { scoreExam, saveAttempt } from '@/lib/scoring'
import rawQuestions from '@/data/questions.json'

type Question = {
  id: string
  stem: string
  options: Record<string, string>
  correct_answer: string
  explanation?: string
  system_tag?: string
  discipline_tag?: string
  subject?: string
}

const questions = rawQuestions as Question[]
// Same pace as the real exam: 75 minutes per 40 questions.
const BLOCK_SECONDS = Math.round((questions.length * 75 * 60) / 40)

export default function ExamPage() {
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [struck, setStruck] = useState<Record<string, string[]>>({})
  const [flagged, setFlagged] = useState<string[]>([])
  const [labOpen, setLabOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const startedAt = useRef(Date.now())
  const latest = useRef({ answers, flagged })
  latest.current = { answers, flagged }

  const finish = useCallback(() => {
    const result = scoreExam(questions, latest.current.answers, latest.current.flagged)
    saveAttempt({
      ...result,
      finishedAt: new Date().toISOString(),
      secondsUsed: Math.round((Date.now() - startedAt.current) / 1000),
      durationSeconds: BLOCK_SECONDS,
    })
    router.push('/dashboard')
  }, [router])

  if (questions.length === 0) {
    return <main className="p-8">No questions found. Check questions.jsonl.</main>
  }

  const q = questions[index]
  const isFlagged = flagged.includes(q.id)
  const unanswered = questions.length - Object.keys(answers).length

  const toggleStrike = (letter: string) =>
    setStruck((prev) => {
      const current = prev[q.id] || []
      return {
        ...prev,
        [q.id]: current.includes(letter) ? current.filter((l) => l !== letter) : [...current, letter],
      }
    })

  const toggleFlag = () =>
    setFlagged((prev) => (prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]))

  return (
    <div className="min-h-screen bg-gray-100">
      <Header subtitle={`Block 1 of 1 · Question ${index + 1} of ${questions.length}`}>
        <BlockTimer duration={BLOCK_SECONDS} onComplete={finish} onWarning={() => {}} warnAt={10 * 60} />
        <button
          type="button"
          onClick={() => setLabOpen(true)}
          className="px-3 py-1 text-sm rounded bg-gray-600 hover:bg-gray-500"
        >
          Lab Values
        </button>
        <button
          type="button"
          onClick={toggleFlag}
          aria-label={isFlagged ? 'Remove flag' : 'Flag for review'}
          aria-pressed={isFlagged}
          className={`px-3 py-1 text-sm rounded ${isFlagged ? 'bg-yellow-500 text-black' : 'bg-gray-600 hover:bg-gray-500'}`}
        >
          {isFlagged ? '★ Flagged' : '☆ Flag'}
        </button>
      </Header>

      <main className="max-w-3xl mx-auto p-6 space-y-6">
        <section className="bg-white rounded border border-gray-300 p-6">
          <p className="text-gray-900 leading-relaxed">{q.stem}</p>
        </section>

        <OptionManager
          options={q.options}
          selected={answers[q.id] || null}
          struck={struck[q.id] || []}
          onSelect={(letter: string) => setAnswers((prev) => ({ ...prev, [q.id]: letter }))}
          onToggleStrike={toggleStrike}
        />

        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => i - 1)}
            className="px-4 py-2 rounded bg-white border border-gray-300 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={index === questions.length - 1}
            onClick={() => setIndex((i) => i + 1)}
            className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>

        <section className="bg-white rounded border border-gray-300 p-4 space-y-4">
          <ReviewGrid
            questionIds={questions.map((x) => x.id)}
            answers={answers}
            flagged={flagged}
            current={index}
            onJump={setIndex}
          />
          {confirming ? (
            <div className="flex items-center gap-3 text-sm">
              <span>
                {unanswered > 0 ? `${unanswered} question(s) unanswered. ` : ''}End the block and see your results?
              </span>
              <button type="button" onClick={finish} className="px-3 py-1 rounded bg-red-600 text-white">
                Yes, end block
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="px-3 py-1 rounded border border-gray-300">
                Keep going
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="px-4 py-2 rounded bg-gray-800 text-white text-sm"
            >
              End Block
            </button>
          )}
        </section>
      </main>

      <LabValuesModal isOpen={labOpen} onClose={() => setLabOpen(false)} />
    </div>
  )
}
