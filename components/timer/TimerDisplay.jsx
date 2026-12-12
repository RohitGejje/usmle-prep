import React, { useState, useEffect, useRef } from 'react'

// TimerDisplay — 75min × 7 block mock test timer
// Props: 
//   initialMinutes = 75
//   initialSeconds = 0
//   onComplete = () => {} // called when timer reaches 0
//   onPause = () => {} // called when paused
//   onResume = () => {} // called when resumed

export function TimerDisplay({ 
  initialMinutes = 75, 
  initialSeconds = 0, 
  onComplete, 
  onPause, 
  onResume 
}) {
  const [minutes, setMinutes] = useState(initialMinutes)
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(true)
  const [isPausedByUser, setIsPausedByUser] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    let minutesValue = initialMinutes
    let secondsValue = initialSeconds
    let isRunningValue = true
    let isPausedByUserValue = false

    if (isRunningValue) {
      timerRef.current = setInterval(() => {
        if (secondsValue <= 0) {
          minutesValue--
          secondsValue = 59
        } else {
          secondsValue--
        }
        setMinutes(minutesValue)
        setSeconds(secondsValue)

        if (minutesValue <= 0 && secondsValue <= 0) {
          clearInterval(timerRef.current)
          setIsRunningValue(false)
          onComplete?.()
        }
      }, 1000)
    }

    return () => clearInterval(timerRef.current)
  }, [initialMinutes, initialSeconds])

  const togglePause = () => {
    isPausedByUserValue = !isPausedByUserValue
    setIsPausedByUser(isPausedByUserValue)
    if (isPausedByUserValue) {
      clearInterval(timerRef.current)
      onPause?.()
    } else {
      // Resume - restart interval
      setIsRunningValue(true)
      onResume?.()
    }
  }

  return (
    <div 
      role="timer" 
      aria-live="polite" 
      aria-label={isRunning ? 'Exam timer running' : 'Exam timer paused'}
      className="timer-display"
    >
      {formatTime(minutes, seconds)}
      <button onClick={togglePause} className="timer-button">
        {isRunning ? 'Pause' : 'Resume'}
      </button>
    </div>
  )
}

function formatTime(m, s) {
  const mins = String(m).padStart(2, '0')
  const secs = String(s).padStart(2, '0')
  return `${mins}:${secs}`
}

TimerDisplay.defaultProps = {
  initialMinutes: 75,
  initialSeconds: 0,
  onComplete: () => {},
  onPause: () => {},
  onResume: () => {},
}
