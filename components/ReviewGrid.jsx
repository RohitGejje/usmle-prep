'use client'
import React from 'react'

// Numbered grid showing answered / flagged / current question; click to jump.
/** @param {{ questionIds?: string[], answers?: Record<string, string>, flagged?: string[], current?: number, onJump?: (index: number) => void }} props */
export default function ReviewGrid({
  questionIds = [],
  answers = {},
  flagged = [],
  current = 0,
  onJump,
}) {
  const answeredCount = questionIds.filter((id) => answers[id]).length
  const flaggedCount = flagged.length
  const unanswered = questionIds.length - answeredCount

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-sm bg-green-200 ring-1 ring-green-400" />
          {answeredCount} answered
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-sm bg-yellow-200 ring-1 ring-yellow-500" />
          {flaggedCount} flagged
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2.5 w-2.5 rounded-sm bg-white ring-1 ring-gray-400" />
          {unanswered} unanswered
        </span>
      </div>
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
        {questionIds.map((id, i) => {
          const isAnswered = Boolean(answers[id])
          const isFlagged = flagged.includes(id)
          const isCurrent = i === current
          return (
            <button
              key={id}
              type="button"
              onClick={() => onJump?.(i)}
              aria-label={`Question ${i + 1}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
              aria-current={isCurrent ? 'true' : undefined}
              className={`relative h-9 rounded-md border text-[13px] font-medium transition-colors ${
                isCurrent ? 'ring-2 ring-[#1d6fd6] ring-offset-1' : ''
              } ${
                isAnswered
                  ? 'border-green-300 bg-green-100 text-green-900 hover:bg-green-200'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {i + 1}
              {isFlagged ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-white bg-yellow-400"
                />
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
