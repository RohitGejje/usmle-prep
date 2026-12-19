'use client'
import React from 'react'

// options: { A: 'text', B: 'text', ... }. Click to select, ✕ (or right-click) to cross an option out.
/** @param {{ options?: Record<string, string>, selected?: string | null, struck?: string[], onSelect?: (letter: string) => void, onToggleStrike?: (letter: string) => void }} props */
export default function OptionManager({ options = {}, selected = null, struck = [], onSelect, onToggleStrike }) {
  return (
    <div role="radiogroup" aria-label="Answer choices" className="space-y-2">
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
            className={`flex items-start gap-3 rounded border p-3 cursor-pointer bg-white ${
              isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <span className="font-semibold w-5">{letter}.</span>
            <span className={`flex-1 ${isStruck ? 'line-through text-gray-400' : ''}`}>{text}</span>
            <button
              type="button"
              aria-label={`${isStruck ? 'Restore' : 'Cross out'} option ${letter}`}
              onClick={(e) => {
                e.stopPropagation()
                onToggleStrike?.(letter)
              }}
              className="text-xs text-gray-400 hover:text-red-500"
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}
