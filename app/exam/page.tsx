'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { scoreExam, saveAttempt } from '@/lib/scoring'
import { saveAttemptToSupabase } from '@/lib/attempts'
import { pickBlock, BLOCK_SECONDS, QUESTIONS_PER_BLOCK } from '@/lib/exam-block'
import { DEFAULT_LAB_VALUES } from '@/lib/labValues'
import rawQuestions from '@/data/questions.json'
import TopBar, { formatClock } from '@/components/nbme/TopBar'
import StatusPanel from '@/components/nbme/StatusPanel'
import BottomBar from '@/components/nbme/BottomBar'
import QuestionPane from '@/components/nbme/QuestionPane'
import SettingsMenu from '@/components/nbme/SettingsMenu'
import ModernExam from '@/components/modern/ModernExam'
import {
  NotesDialog,
  CalculatorDialog,
  LabValuesDialog,
  HelpDialog,
  EndBlockDialog,
  KeyDialog,
  LockOverlay,
} from '@/components/nbme/Dialogs'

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

const allQuestions = rawQuestions as Question[]

type Dialog = null | 'lab' | 'notes' | 'calc' | 'help' | 'key' | 'end'

export default function ExamPage() {
  const router = useRouter()
  // One block = a random 40-question sample from the bank, 75 minutes.
  // Picked on the client only (after mount) so SSR and hydration match.
  const [questions, setQuestions] = useState<Question[] | null>(null)
  useEffect(() => {
    setQuestions(pickBlock(allQuestions, QUESTIONS_PER_BLOCK))
  }, [])

  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [struck, setStruck] = useState<Record<string, string[]>>({})
  const [flagged, setFlagged] = useState<string[]>([])
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [timeByQuestion, setTimeByQuestion] = useState<Record<string, number>>({})

  const [remaining, setRemaining] = useState(BLOCK_SECONDS)
  const [showStrikeout, setShowStrikeout] = useState(true)
  const [zoom, setZoom] = useState(100)
  const [dark, setDark] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [locked, setLocked] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [mode, setMode] = useState<'modern' | 'nbme'>('modern')

  // Restore the chosen exam interface (Modern by default, NBME replica optional)
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('usmle-prep:exam-mode')
      if (stored === 'nbme' || stored === 'modern') setMode(stored)
    } catch {
      /* storage unavailable — keep default */
    }
  }, [])

  const changeMode = (m: 'modern' | 'nbme') => {
    setMode(m)
    try {
      window.localStorage.setItem('usmle-prep:exam-mode', m)
    } catch {
      /* ignore */
    }
  }

  const startedAt = useRef(Date.now())
  const latest = useRef({ answers, flagged })
  latest.current = { answers, flagged }
  const notesRef = useRef(notes)
  notesRef.current = notes
  const timeRef = useRef(timeByQuestion)
  timeRef.current = timeByQuestion

  const finish = useCallback(() => {
    if (!questions || questions.length === 0) return
    const result = scoreExam(questions, latest.current.answers, latest.current.flagged)
    const attempt = {
      ...result,
      startedAt: new Date(startedAt.current).toISOString(),
      finishedAt: new Date().toISOString(),
      secondsUsed: Math.round((Date.now() - startedAt.current) / 1000),
      durationSeconds: BLOCK_SECONDS,
    }
    saveAttempt(attempt)

    // Cross-device history: write-through when signed in (silently skipped otherwise)
    const answerRows = questions.map((qq, i) => ({
      question_id: qq.id,
      position: i,
      selected: latest.current.answers[qq.id] ?? null,
      is_correct: latest.current.answers[qq.id] === qq.correct_answer,
      time_spent_seconds: timeRef.current[qq.id] || 0,
      flagged: latest.current.flagged.includes(qq.id),
      note: notesRef.current[qq.id] || null,
    }))
    saveAttemptToSupabase(attempt, answerRows).catch(() => {})

    router.push('/dashboard')
  }, [questions, router])

  // Block countdown
  useEffect(() => {
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    return () => clearInterval(id)
  }, [])

  // Per-question time spent (seconds) — used for answer history + analytics
  useEffect(() => {
    const current = questions?.[index]
    if (!current) return undefined
    const id = setInterval(() => {
      setTimeByQuestion((prev) => ({ ...prev, [current.id]: (prev[current.id] || 0) + 1 }))
    }, 1000)
    return () => clearInterval(id)
  }, [questions, index])

  useEffect(() => {
    if (remaining === 0) finish()
  }, [remaining, finish])

  // Letter keys select an answer (NBME keyboard support)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialog || locked) return
      const q = questions?.[index]
      if (!q) return
      const k = e.key.toUpperCase()
      if (k.length === 1 && q.options[k]) {
        setAnswers((prev) => ({ ...prev, [q.id]: k }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [questions, index, dialog, locked])

  if (questions === null) {
    return (
      <div className="nbme">
        <div className="nbme-main" style={{ alignItems: 'center', justifyContent: 'center' }}>
          <p>Loading exam…</p>
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return <main className="p-8">No questions found. Check questions.jsonl.</main>
  }

  const q = questions[index]
  const isFlagged = flagged.includes(q.id)
  const unanswered = questions.length - Object.keys(answers).length

  const goto = (i: number) => setIndex(Math.max(0, Math.min(questions.length - 1, i)))
  const next = () => goto(index + 1)
  const prev = () => goto(index - 1)

  const toggleStrike = (letter: string) =>
    setStruck((prev) => {
      const cur = prev[q.id] || []
      return {
        ...prev,
        [q.id]: cur.includes(letter) ? cur.filter((l) => l !== letter) : [...cur, letter],
      }
    })

  const toggleFlag = () =>
    setFlagged((prev) => (prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]))

  const saveNote = (text: string) => {
    setNotes((prev) => {
      const copy = { ...prev }
      if (text.trim()) copy[q.id] = text
      else delete copy[q.id]
      return copy
    })
    setDialog(null)
  }

  const deleteNote = () => {
    setNotes((prev) => {
      const copy = { ...prev }
      delete copy[q.id]
      return copy
    })
    setDialog(null)
  }

  const dialogs = (
    <>
      {settingsOpen ? (
        <SettingsMenu
          zoom={zoom}
          onZoom={setZoom}
          dark={dark}
          onDark={setDark}
          showStrikeout={showStrikeout}
          onToggleStrikeout={() => setShowStrikeout((v) => !v)}
          onHelp={() => setDialog('help')}
          onClose={() => setSettingsOpen(false)}
          mode={mode}
          onMode={changeMode}
        />
      ) : null}

      {dialog === 'lab' ? <LabValuesDialog labData={DEFAULT_LAB_VALUES} onClose={() => setDialog(null)} /> : null}

      {dialog === 'notes' ? (
        <NotesDialog
          initial={notes[q.id] || ''}
          onSave={saveNote}
          onDelete={deleteNote}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog === 'calc' ? <CalculatorDialog onClose={() => setDialog(null)} /> : null}

      {dialog === 'help' ? <HelpDialog onClose={() => setDialog(null)} /> : null}

      {dialog === 'key' ? <KeyDialog questions={questions} onClose={() => setDialog(null)} /> : null}

      {dialog === 'end' ? (
        <EndBlockDialog
          unanswered={unanswered}
          onConfirm={finish}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {locked ? <LockOverlay onUnlock={() => setLocked(false)} /> : null}
    </>
  )

  if (mode === 'modern') {
    return (
      <>
        <ModernExam
          questions={questions}
          index={index}
          answers={answers}
          struck={struck}
          flagged={flagged}
          notes={notes}
          remaining={remaining}
          showStrikeout={showStrikeout}
          zoom={zoom}
          onSelect={(letter: string) => setAnswers((prev) => ({ ...prev, [q.id]: letter }))}
          onToggleStrike={toggleStrike}
          onToggleFlag={toggleFlag}
          onGoto={goto}
          onNext={next}
          onPrev={prev}
          onLabValues={() => setDialog('lab')}
          onNotes={() => setDialog('notes')}
          onCalculator={() => setDialog('calc')}
          onSettings={() => setSettingsOpen((v) => !v)}
          onEndBlock={() => setDialog('end')}
        />
        {dialogs}
      </>
    )
  }

  return (
    <div
      className={`nbme${dark ? ' is-dark' : ''}`}
      style={{ fontSize: `${Math.round(12 * (zoom / 100) * 100) / 100}pt` }}
      data-theme={dark ? 'dark' : 'default'}
    >
      <StatusPanel
        questions={questions}
        index={index}
        answers={answers}
        flagged={flagged}
        notes={notes}
        onJump={(i: number) => {
          goto(i)
          setNavOpen(false)
        }}
        onKey={() => setDialog('key')}
        open={navOpen}
      />
      {navOpen ? (
        <button
          type="button"
          className="nbme-nav-backdrop"
          aria-label="Close question status"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <div className="nbme-main">
        <TopBar
          index={index}
          total={questions.length}
          blockNumber={1}
          blockTotal={1}
          onPrev={prev}
          onNext={next}
          onLabValues={() => setDialog('lab')}
          onNotes={() => setDialog('notes')}
          onCalculator={() => setDialog('calc')}
          onSettings={() => setSettingsOpen((v) => !v)}
          onToggleNav={() => setNavOpen((v) => !v)}
        />

        <QuestionPane
          question={q}
          index={index}
          selected={answers[q.id] || null}
          struck={struck[q.id] || []}
          flagged={isFlagged}
          showStrikeout={showStrikeout}
          onSelect={(letter: string) => setAnswers((prev) => ({ ...prev, [q.id]: letter }))}
          onToggleStrike={toggleStrike}
          onToggleFlag={toggleFlag}
          onProceed={next}
        />

        <BottomBar
          remaining={remaining}
          dayRemaining={remaining}
          onLock={() => setLocked(true)}
          onEndBlock={() => setDialog('end')}
        />
      </div>

      {dialogs}
    </div>
  )
}
