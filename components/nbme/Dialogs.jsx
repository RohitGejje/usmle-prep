'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Icon } from './TopBar'

function DialogShell({ title, onClose, children, width = 460 }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="nbme-overlay" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="nbme-dialog" role="dialog" aria-modal="true" aria-label={title} style={{ width }}>
        <div className="nbme-dialog-head">
          <h2>{title}</h2>
          <button type="button" className="nbme-close" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="nbme-dialog-body">{children}</div>
      </div>
    </div>
  )
}

/* ------------------------------- Notes ------------------------------- */

export function NotesDialog({ initial = '', onSave, onDelete, onClose }) {
  const [text, setText] = useState(initial)
  return (
    <DialogShell title="Notes" onClose={onClose} width={460}>
      <textarea
        className="nbme-notearea"
        maxLength={700}
        aria-label="Notes"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div>
        <button type="button" className="nbme-btn nbme-btn-primary" onClick={() => onSave(text)}>
          Save and Close
        </button>
        <button type="button" className="nbme-btn" onClick={onDelete} disabled={!initial && !text}>
          Delete Note
        </button>
      </div>
    </DialogShell>
  )
}

/* ----------------------------- Calculator ---------------------------- */

export function CalculatorDialog({ onClose }) {
  const [display, setDisplay] = useState('0')
  const [acc, setAcc] = useState(null)
  const [op, setOp] = useState(null)
  const [fresh, setFresh] = useState(true)

  const input = (d) => {
    setDisplay((prev) => {
      if (fresh || prev === '0') return d
      if (d === '.' && prev.includes('.')) return prev
      return prev + d
    })
    setFresh(false)
  }

  const apply = (a, b, o) => {
    switch (o) {
      case '+':
        return a + b
      case '-':
        return a - b
      case '×':
        return a * b
      case '÷':
        return b === 0 ? NaN : a / b
      default:
        return b
    }
  }

  const pressOp = (nextOp) => {
    const val = parseFloat(display)
    if (acc !== null && op && !fresh) {
      const r = apply(acc, val, op)
      setAcc(r)
      setDisplay(String(r))
    } else {
      setAcc(val)
    }
    setOp(nextOp)
    setFresh(true)
  }

  const equals = () => {
    if (acc === null || !op) return
    const val = parseFloat(display)
    const r = apply(acc, val, op)
    setDisplay(Number.isFinite(r) ? String(Math.round(r * 1e10) / 1e10) : 'Error')
    setAcc(null)
    setOp(null)
    setFresh(true)
  }

  const clear = () => {
    setDisplay('0')
    setAcc(null)
    setOp(null)
    setFresh(true)
  }

  const sign = () => {
    setDisplay((p) => (p.startsWith('-') ? p.slice(1) : `-${p}`))
  }

  const pct = () => {
    setDisplay((p) => String(parseFloat(p) / 100))
  }

  const keys = [
    ['7', '8', '9', '÷'],
    ['4', '5', '6', '×'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
  ]

  return (
    <DialogShell title="Calculator" onClose={onClose} width={300}>
      <div className="nbme-calc">
        <div className="nbme-calc-display" aria-live="polite">
          {display}
        </div>
        <div style={{ marginBottom: 6 }}>
          <button type="button" className="nbme-btn" onClick={clear}>
            C
          </button>
          <button type="button" className="nbme-btn" onClick={sign}>
            +/-
          </button>
          <button type="button" className="nbme-btn" onClick={pct}>
            %
          </button>
        </div>
        <div className="nbme-calc-grid">
          {keys.flat().map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (k === '=') equals()
                else if (['+', '-', '×', '÷'].includes(k)) pressOp(k)
                else input(k)
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
    </DialogShell>
  )
}

/* ----------------------------- Lab Values ---------------------------- */

/**
 * @param {{ labData?: { name: string, value: string, unit: string }[], onClose: () => void }} props
 */
export function LabValuesDialog({ labData = [], onClose }) {
  const [q, setQ] = useState('')
  const rows = useMemo(
    () =>
      labData.filter(
        (l) =>
          !q.trim() ||
          l.name.toLowerCase().includes(q.toLowerCase()) ||
          l.unit.toLowerCase().includes(q.toLowerCase())
      ),
    [q, labData]
  )
  return (
    <DialogShell title="Lab Values" onClose={onClose} width={520}>
      <input
        className="nbme-labsearch"
        type="search"
        placeholder="Search lab values…"
        aria-label="Search lab values"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
      />
      <table className="nbme-labtable">
        <thead>
          <tr>
            <th>Test</th>
            <th>Reference value</th>
            <th>Units</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => (
            <tr key={l.name}>
              <td>{l.name}</td>
              <td>{l.value}</td>
              <td>{l.unit}</td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={3}>No matches.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </DialogShell>
  )
}

/* ------------------------------- Help -------------------------------- */

export function HelpDialog({ onClose }) {
  return (
    <DialogShell title="Exam Interface and Features" onClose={onClose} width={680}>
      <div className="nbme-help">
        <h3>Exam Navigation</h3>
        <p>
          <b>Question Status Panel</b> — At the left of the screen, the Question Status Panel indicates your
          location within the exam section and displays information about the status of each question. A dot
          indicates an unanswered question. A flag indicates a question you have marked. A pencil indicates a
          question where you have left a note.
        </p>
        <p>
          <b>Previous/Next</b> — Moves backward or forward one screen. The number on the left indicates the
          current question and the number on the right indicates the total number of questions in the current
          block.
        </p>
        <p>
          <b>Lock</b> — Locks your exam if you must take an unauthorized break. This does not pause the exam
          timer.
        </p>
        <p>
          <b>End Block</b> — After completing all the questions in a block, you may click End Block to finalize
          your responses and proceed to the next block. You will not be able to return to a block after it has
          been ended.
        </p>
        <h3>Managing Time</h3>
        <p>
          <b>Block Time Remaining</b> — Maximum time remaining to complete the current block.
        </p>
        <p>
          <b>Day Time Remaining</b> — Maximum time remaining to complete the entire exam.
        </p>
        <h3>Answering Questions</h3>
        <p>
          Select your choice using the mouse or the letter keys (A, B, C…). You may change your answer at any
          time until you end the block.
        </p>
        <p>
          <b>Strikeout</b> — Right-click an answer option (or use the strikeout button) to strike out that
          option. Right-click again to remove the strikeout.
        </p>
        <p>
          <b>Mark</b> — Places a flag mark in the Question Status Panel for this question.
        </p>
        <p>
          <b>Lab Values</b> — Opens a searchable reference containing laboratory values.
        </p>
        <p>
          <b>Notes</b> — Adds a note to the exam question. A pencil icon will be added to the Question Status
          Panel for this question.
        </p>
        <p>
          <b>Calculator</b> — Opens a basic calculator.
        </p>
        <h3>Settings</h3>
        <p>
          <b>Resize Text</b> — Resizes the text of the exam interface and questions (100% / 125% / 150% / 200%).
        </p>
        <p>
          <b>Color Theme</b> — Switches between the default color theme and a dark theme.
        </p>
        <p>
          <b>Show/Hide Strikeout</b> — When enabled, displays a strikeout icon next to each answer option.
        </p>
      </div>
    </DialogShell>
  )
}

/* --------------------------- End Block confirm ------------------------ */

export function EndBlockDialog({ unanswered, onConfirm, onCancel }) {
  const incomplete = unanswered > 0
  return (
    <div className="nbme-overlay" role="presentation">
      <div className="nbme-dialog" role="alertdialog" aria-modal="true" aria-label="End Block" style={{ width: 520 }}>
        <div className="nbme-dialog-head">
          <h2>{incomplete ? 'Warning - This block is incomplete!' : 'End Block'}</h2>
        </div>
        <div className="nbme-dialog-body">
          {incomplete ? (
            <>
              <p style={{ marginTop: 0 }}>
                Number of unanswered items in this block: <b>{unanswered}</b>
              </p>
              <p>If you end this block you will not be able to return.</p>
            </>
          ) : (
            <p style={{ marginTop: 0 }}>
              You have answered all questions in this block. If you end this block you will not be able to return.
            </p>
          )}
          <div style={{ marginTop: 14, textAlign: 'right' }}>
            <button type="button" className="nbme-btn nbme-btn-danger" onClick={onConfirm}>
              End Block
            </button>
            <button type="button" className="nbme-btn" onClick={onCancel}>
              Remain in Block
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ Answer Key ---------------------------- */

export function KeyDialog({ questions, onClose }) {
  return (
    <DialogShell title="Answer Key" onClose={onClose} width={560}>
      <div className="nbme-keygrid">
        {questions.map((q, i) => (
          <div key={q.id}>
            {i + 1}. {q.correct_answer || '—'}
          </div>
        ))}
      </div>
      <p style={{ marginTop: 14, fontSize: '9.5pt' }}>
        Sample-test information only — the actual exam does not show an answer key.
      </p>
    </DialogShell>
  )
}

/* ------------------------------- Lock -------------------------------- */

export function LockOverlay({ onUnlock }) {
  return (
    <div className="nbme-lockoverlay" role="dialog" aria-modal="true" aria-label="Exam locked">
      <h2>Exam Locked</h2>
      <p style={{ margin: 0 }}>The timer keeps running while the exam is locked.</p>
      <button type="button" className="nbme-btn nbme-btn-primary" style={{ color: '#000' }} onClick={onUnlock}>
        Resume Exam
      </button>
    </div>
  )
}

export { Icon }
