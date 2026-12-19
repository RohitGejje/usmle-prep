'use client'
import React, { useEffect, useRef, useState } from 'react'

export function formatClock(totalSeconds) {
  const s = Math.max(0, totalSeconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// Countdown for one exam block. duration is in seconds.
/** @param {{ duration?: number, onComplete?: () => void, onWarning?: () => void, warnAt?: number }} props */
export default function BlockTimer({ duration = 75 * 60, onComplete, onWarning, warnAt = 10 * 60 }) {
  const [remaining, setRemaining] = useState(duration)
  const callbacks = useRef({ onComplete, onWarning })
  callbacks.current = { onComplete, onWarning }

  useEffect(() => {
    const id = setInterval(() => setRemaining((prev) => Math.max(0, prev - 1)), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (remaining === warnAt && warnAt < duration) callbacks.current.onWarning?.()
    if (remaining === 0) callbacks.current.onComplete?.()
  }, [remaining, warnAt, duration])

  const warning = remaining <= warnAt
  const pct = duration > 0 ? (remaining / duration) * 100 : 0

  return (
    <div
      role="timer"
      aria-label={`Time remaining ${formatClock(remaining)}`}
      className={`flex min-w-[132px] items-center gap-2 rounded-md border px-3 py-1.5 ${
        warning ? 'border-red-400 bg-red-950/40' : 'border-white/15 bg-black/20'
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`h-4 w-4 shrink-0 ${warning ? 'text-red-300' : 'text-gray-300'}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span
        className={`tabular text-[15px] font-semibold leading-none ${
          warning ? 'text-red-200' : 'text-white'
        }`}
      >
        {formatClock(remaining)}
      </span>
      <span className="relative hidden h-1.5 w-10 overflow-hidden rounded-full bg-white/15 sm:block">
        <span
          className={`absolute inset-y-0 left-0 rounded-full ${
            warning ? 'bg-red-400' : 'bg-[#5aa7ff]'
          }`}
          style={{ width: `${pct}%` }}
        />
      </span>
    </div>
  )
}
