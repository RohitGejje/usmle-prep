'use client'
import React, { useEffect, useRef, useState } from 'react'

export function formatClock(totalSeconds) {
  const s = Math.max(0, totalSeconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// Countdown bar for one exam block. duration is in seconds.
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
  const elapsedPct = duration > 0 ? ((duration - remaining) / duration) * 100 : 100

  return (
    <div
      role="timer"
      aria-label={`Time remaining ${formatClock(remaining)}`}
      className="flex items-center gap-3 min-w-[200px]"
    >
      <div className="relative flex-1 h-3 rounded-full bg-gray-500 overflow-hidden">
        <div
          className={`absolute left-0 top-0 bottom-0 ${warning ? 'bg-red-500 animate-pulse' : 'bg-blue-400'}`}
          style={{ width: `${elapsedPct}%` }}
        />
      </div>
      <span className="font-mono text-sm tabular-nums">{formatClock(remaining)}</span>
    </div>
  )
}
