'use client'
import React from 'react'

// options: { A: 'text', B: 'text', ... }. Click to select, ✕ (or right-click) to cross an option out.
/** @param {{ options?: Record<string, string>, selected?: string | null, struck?: string[], onSelect?: (letter: string) => void, onToggleStrike?: (letter: string) => void }} props */
export default function OptionManager({
  options = {},
  selected = null,
  struck = [],
  onSelect,
  onToggleStrike,
}) {
  return (
    <div role="radiogroup" aria-label="Answer choices" className="space-y-2.5">
      {Object.entries(options).map(([letter, text]) => {
        const isSelected = selected === letter
        const isStruck = struck.includes(letter)
        return (
          <div
            key={letter}
            role="radio"
            aria-checked={isSelected}
            tabIndex={0}
            onClick={() => onSelect?.(letter)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect?.(letter)
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault()
              onToggleStrike?.(letter)
            }}
            className={`group flex cursor-pointer items-start gap-3 rounded-lg border bg-white px-4 py-3.5 transition-all ${
              isSelected
                ? 'border-[#1d6fd6] bg-blue-50/70 shadow-[0_0_0_1px_#1d6fd6]'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <span
              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[12px] font-bold ${
                isSelected
                  ? 'border-[#1d6fd6] bg-[#1d6fd6] text-white'
                  : 'border-gray-400 text-gray-700 group-hover:border-gray-500'
              }`}
            >
              {letter}
            </span>
            <span
              className={`flex-1 text-[15px] leading-relaxed ${
                isStruck ? 'text-gray-400 line-through' : 'text-gray-900'
              }`}
            >
              {text}
            </span>
            <button
              type="button"
              aria-label={`${isStruck ? 'Restore' : 'Cross out'} option ${letter}`}
              title={isStruck ? 'Restore option' : 'Cross out option'}
              onClick={(e) => {
                e.stopPropagation()
                onToggleStrike?.(letter)
              }}
              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded text-xs transition-colors ${
                isStruck
                  ? 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  : 'text-gray-400 opacity-60 hover:bg-red-50 hover:text-red-600 group-hover:opacity-100'
              }`}
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}
