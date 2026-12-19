'use client'
import React from 'react'
import { Icon } from './TopBar'

/** Strikeout "abc" icon used on the right of each answer option. */
function StrikeoutIcon({ struck }) {
  return (
    <svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true" focusable="false">
      <text x="1" y="14" fontSize="11" fontFamily="Arial, sans-serif" fill="currentColor">
        abc
      </text>
      <line x1="0" y1="9.5" x2="22" y2="9.5" stroke="currentColor" strokeWidth="1.5" />
      {struck ? <line x1="0" y1="4" x2="22" y2="4" stroke="currentColor" strokeWidth="0" /> : null}
    </svg>
  )
}

/**
 * The NBME item view: Mark Question checkbox, numbered stem, bordered
 * option list with radio + letter + text + strikeout button, and the
 * "Proceed to Next Item" button.
 */
export default function QuestionPane({
  question,
  index,
  selected,
  struck,
  flagged,
  showStrikeout,
  onSelect,
  onToggleStrike,
  onToggleFlag,
  onProceed,
}) {
  return (
    <div className="nbme-question">
      <label className="nbme-mark">
        <input type="checkbox" checked={flagged} onChange={onToggleFlag} />
        <Icon name="flag" size={15} />
        <span>Mark Question</span>
      </label>

      <div className="nbme-stemwrap">
        <span className="nbme-stemseq">{index + 1}.</span>
        <span className="nbme-stemtext">{question.stem}</span>
      </div>

      <div className="nbme-optionoutline" role="radiogroup" aria-label="Answer choices">
        {Object.entries(question.options).map(([letter, text]) => {
          const isSelected = selected === letter
          const isStruck = struck.includes(letter)
          return (
            <div key={letter} className={`nbme-option${isStruck ? ' struck' : ''}`}>
              <label className="nbme-optionlabel">
                <input
                  type="radio"
                  name="nbme-answer"
                  value={letter}
                  checked={isSelected}
                  aria-checked={isSelected}
                  onChange={() => onSelect(letter)}
                />
                <span className="nbme-optletter">{letter}.</span>
                <span className="nbme-opttext">{text}</span>
              </label>
              {showStrikeout ? (
                <button
                  type="button"
                  className="nbme-strikeout"
                  aria-pressed={isStruck}
                  aria-label={`Strikeout/Eliminate ${letter} text`}
                  title="Strikeout"
                  onClick={() => onToggleStrike(letter)}
                >
                  <StrikeoutIcon struck={isStruck} />
                </button>
              ) : null}
            </div>
          )
        })}
      </div>

      <div>
        <button type="button" className="nbme-proceed" onClick={onProceed}>
          Proceed to Next Item
        </button>
      </div>
    </div>
  )
}
