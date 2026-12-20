'use client'
import React, { useEffect, useState } from 'react'
import { Icon, formatClock } from '@/components/nbme/TopBar'

function StrikeoutIcon() {
  return (
    <svg width="18" height="16" viewBox="0 0 22 20" aria-hidden="true" focusable="false">
      <text x="1" y="14" fontSize="11" fontFamily="Arial, sans-serif" fill="currentColor">
        abc
      </text>
      <line x1="0" y1="9.5" x2="22" y2="9.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="6" height="6" rx="1.2" />
      <rect x="9" y="1" width="6" height="6" rx="1.2" />
      <rect x="1" y="9" width="6" height="6" rx="1.2" />
      <rect x="9" y="9" width="6" height="6" rx="1.2" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 4.6V8l2.2 1.4" />
    </svg>
  )
}

/**
 * Modern, minimal exam experience: one column of content with on-demand
 * question palette, a single quiet top bar and a slim footer.
 */
export default function ModernExam({
  questions,
  index,
  answers,
  struck,
  flagged,
  notes,
  remaining,
  showStrikeout,
  zoom = 100,
  onSelect,
  onToggleStrike,
  onToggleFlag,
  onGoto,
  onNext,
  onPrev,
  onLabValues,
  onNotes,
  onCalculator,
  onSettings,
  onEndBlock,
}) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const q = questions[index]
  const total = questions.length
  const answeredCount = questions.filter((x) => answers[x.id]).length
  const pct = total ? Math.round((answeredCount / total) * 100) : 0
  const isFlagged = flagged.includes(q.id)
  const qStruck = struck[q.id] || []

  useEffect(() => {
    if (!paletteOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setPaletteOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen])

  const timerClass =
    remaining <= 60 ? ' is-danger' : remaining <= 300 ? ' is-warn' : ''

  return (
    <div className="ex" style={{ fontSize: `${Math.round((16 * zoom) / 100)}px` }}>
      <header className="ex-top">
        <div className="ex-brand">
          <span className="ex-brand-mark">US</span>
          <span className="ex-brand-text">USMLE Prep</span>
        </div>

        <div className="ex-progress">
          <span className="ex-progress-label">
            {index + 1} / {total}
          </span>
          <div
            className="ex-progress-track"
            role="progressbar"
            aria-label="Answered questions"
            aria-valuenow={answeredCount}
            aria-valuemin={0}
            aria-valuemax={total}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="ex-top-right">
          <span
            className={`ex-timer${timerClass}`}
            role="timer"
            aria-label={`Time remaining ${formatClock(remaining)}`}
          >
            <ClockIcon />
            {formatClock(remaining)}
          </span>

          <div className="ex-tools">
            <button type="button" className="ex-tool" aria-label="Lab Values" title="Lab Values" onClick={onLabValues}>
              <Icon name="flask" size={15} />
              <span className="ex-tool-label">Lab Values</span>
            </button>
            <button type="button" className="ex-tool" aria-label="Notes" title="Notes" onClick={onNotes}>
              <Icon name="pencil" size={15} />
              <span className="ex-tool-label">Notes</span>
            </button>
            <button type="button" className="ex-tool" aria-label="Calculator" title="Calculator" onClick={onCalculator}>
              <Icon name="calculator" size={15} />
              <span className="ex-tool-label">Calculator</span>
            </button>
            <button type="button" className="ex-tool" aria-label="Settings" title="Settings" onClick={onSettings}>
              <Icon name="gear" size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="ex-main">
        <div className="ex-card">
          <div className="ex-qhead">
            <span className="ex-qnum">Question {index + 1}</span>
            <label className="ex-mark">
              <input type="checkbox" checked={isFlagged} onChange={onToggleFlag} />
              <span>Mark Question</span>
            </label>
          </div>

          <div className="ex-stem">{q.stem}</div>

          <div className="ex-options" role="radiogroup" aria-label="Answer choices">
            {Object.entries(q.options).map(([letter, text]) => {
              const isSelected = answers[q.id] === letter
              const isStruck = qStruck.includes(letter)
              return (
                <div
                  key={letter}
                  className={`ex-option${isSelected ? ' is-selected' : ''}${isStruck ? ' is-struck' : ''}`}
                >
                  <label className="ex-optionlabel">
                    <input
                      type="radio"
                      name="ex-answer"
                      value={letter}
                      checked={isSelected}
                      onChange={() => onSelect(letter)}
                    />
                    <span className="ex-letter">{letter}</span>
                    <span className="ex-opttext">{text}</span>
                  </label>
                  {showStrikeout ? (
                    <button
                      type="button"
                      className="ex-strike"
                      aria-pressed={isStruck}
                      aria-label={`Strikeout/Eliminate ${letter} text`}
                      title="Strikeout"
                      onClick={() => onToggleStrike(letter)}
                    >
                      <StrikeoutIcon />
                    </button>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </main>

      <footer className="ex-foot">
        <button
          type="button"
          className="ex-navbtn"
          aria-label="Previous"
          disabled={index === 0}
          onClick={onPrev}
        >
          <Icon name="arrowLeft" size={18} />
          <span>Previous</span>
        </button>

        <button
          type="button"
          className="ex-palettebtn"
          aria-label={`Question palette, ${answeredCount} of ${total} answered`}
          onClick={() => setPaletteOpen(true)}
        >
          <GridIcon />
          <span>
            1–{total} · {answeredCount} answered
          </span>
        </button>

        <button
          type="button"
          className="ex-navbtn"
          aria-label="Next"
          disabled={index === total - 1}
          onClick={onNext}
        >
          <span>Next</span>
          <Icon name="arrowRight" size={18} />
        </button>

        <button type="button" className="ex-endbtn" onClick={onEndBlock}>
          End Block
        </button>
      </footer>

      {paletteOpen ? (
        <div
          className="ex-palette-overlay"
          role="presentation"
          onMouseDown={(e) => e.target === e.currentTarget && setPaletteOpen(false)}
        >
          <div className="ex-palette" role="dialog" aria-modal="true" aria-label="Question palette">
            <div className="ex-palette-head">
              <h2>Questions</h2>
              <span className="ex-palette-count">
                {answeredCount} of {total} answered
              </span>
              <button
                type="button"
                className="ex-palette-close"
                aria-label="Close question palette"
                onClick={() => setPaletteOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="ex-palette-grid">
              {questions.map((qq, i) => {
                const answered = Boolean(answers[qq.id])
                const isFlag = flagged.includes(qq.id)
                const hasNote = Boolean(notes && notes[qq.id])
                const cls = [
                  'ex-cell',
                  answered ? 'answered' : 'unanswered',
                  isFlag ? 'flagged' : '',
                  hasNote ? 'noted' : '',
                  i === index ? 'current' : '',
                ]
                  .filter(Boolean)
                  .join(' ')
                return (
                  <button
                    key={qq.id}
                    type="button"
                    className={cls}
                    aria-current={i === index ? 'true' : undefined}
                    aria-label={`Question ${i + 1}${answered ? ', answered' : ', unanswered'}${
                      isFlag ? ', marked' : ''
                    }${hasNote ? ', has note' : ''}`}
                    onClick={() => {
                      onGoto(i)
                      setPaletteOpen(false)
                    }}
                  >
                    {i + 1}
                  </button>
                )
              })}
            </div>

            <div className="ex-palette-legend">
              <span>
                <i className="ex-legend-dot answered" /> Answered
              </span>
              <span>
                <i className="ex-legend-dot" /> Unanswered
              </span>
              <span>
                <i className="ex-legend-dot flagged" /> Flagged
              </span>
              <span>
                <i className="ex-legend-dot noted" /> Note
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
