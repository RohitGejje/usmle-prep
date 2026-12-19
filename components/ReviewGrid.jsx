'use client'
import React from 'react'

// Numbered grid showing answered / flagged / current question; click to jump.
/** @param {{ questionIds?: string[], answers?: Record<string, string>, flagged?: string[], current?: number, onJump?: (index: number) => void }} props */
export default function ReviewGrid({ questionIds = [], answers = {}, flagged = [], current = 0, onJump }) {
  const answeredCount = questionIds.filter((id) => answers[id]).length
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
        <span>{answeredCount} answered</span>
        <span>{flagged.length} flagged</span>
        <span>{questionIds.length - answeredCount} unanswered</span>
      </div>
      <div className="grid grid-cols-10 gap-2">
        {questionIds.map((id, i) => {
          const isAnswered = Boolean(answers[id])
          const isFlagged = flagged.includes(id)
          return (
            <button
              key={id}
              type="button"
              onClick={() => onJump?.(i)}
              aria-label={`Question ${i + 1}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
              aria-current={i === current ? 'true' : undefined}
              className={`h-9 rounded text-sm border ${
                i === current ? 'ring-2 ring-blue-600' : ''
              } ${isAnswered ? 'bg-green-100 border-green-300' : 'bg-white border-gray-300'} ${
                isFlagged ? 'border-yellow-500 border-2' : ''
              }`}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}
