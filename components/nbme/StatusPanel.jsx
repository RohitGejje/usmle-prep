'use client'
import React from 'react'
import { Icon } from './TopBar'

/**
 * NBME Question Status panel (left rail).
 * Dot = unanswered, flag = marked for review, pencil = has a note.
 */
export default function StatusPanel({ questions, index, answers, flagged, notes, onJump, onKey, open = false }) {
  return (
    <nav className={`nbme-nav${open ? ' is-open' : ''}`} aria-label="Question Status">
      <h2>Question Status</h2>
      <ol>
        {questions.map((q, i) => {
          const answered = Boolean(answers[q.id])
          const isFlagged = flagged.includes(q.id)
          const hasNote = Boolean(notes && notes[q.id])
          const cls = [
            i === index ? 'selected' : '',
            answered ? 'answered' : 'unanswered',
            isFlagged ? 'marked' : '',
            hasNote ? 'noted' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <li
              key={q.id}
              className={cls}
              tabIndex={0}
              onClick={() => onJump(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onJump(i)
                }
              }}
              aria-current={i === index ? 'true' : undefined}
              aria-label={`Question ${i + 1}${answered ? ', answered' : ', unanswered'}${
                isFlagged ? ', marked' : ''
              }${hasNote ? ', has note' : ''}`}
            >
              <div className="nbme-navans" aria-hidden="true">
                {!answered ? <span className="nbme-dot" /> : null}
              </div>
              <div className="nbme-navseq" title={String(i + 1)}>
                {i + 1}
              </div>
              <div className="nbme-navmark" aria-hidden="true">
                {isFlagged ? <Icon name="flag" size={12} /> : null}
              </div>
              <div className="nbme-navnotes" aria-hidden="true">
                {hasNote ? <Icon name="pencil" size={10} /> : null}
              </div>
            </li>
          )
        })}
      </ol>
      {onKey ? (
        <button type="button" className="nbme-keybtn" onClick={onKey}>
          Key
        </button>
      ) : null}
    </nav>
  )
}
