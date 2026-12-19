'use client'
import React, { useEffect, useRef, useState } from 'react'

export function formatTime(totalSeconds) {
  const s = Math.max(0, totalSeconds)
  const mins = String(Math.floor(s / 60)).padStart(2, '0')
  const secs = String(s % 60).padStart(2, '0')
  return `${mins}:${secs}`
}

// Pausable countdown. Calls onComplete once when it reaches 00:00.
export function TimerDisplay({ initialMinutes = 75, initialSeconds = 0, onComplete, onPause, onResume }) {
  const [remaining, setRemaining] = useState(initialMinutes * 60 + initialSeconds)
  const [running, setRunning] = useState(true)
  const completeRef = useRef(onComplete)
  completeRef.current = onComplete

  const finished = remaining === 0

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setRemaining((prev) => Math.max(0, prev - 1)), 1000)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => {
    if (finished) {
      setRunning(false)
      completeRef.current?.()
    }
  }, [finished])

  const toggle = () => {
    if (running) {
      setRunning(false)
      onPause?.()
    } else {
      setRunning(true)
      onResume?.()
    }
  }

  const label = finished ? 'Exam timer finished' : running ? 'Exam timer running' : 'Exam timer paused'

  return (
    <div role="timer" aria-live="polite" aria-label={label} className="timer-display">
      <span>{formatTime(remaining)}</span>
      {!finished && (
        <button type="button" onClick={toggle} className="timer-button">
          {running ? 'Pause' : 'Resume'}
        </button>
      )}
    </div>
  )
}

export default TimerDisplay
