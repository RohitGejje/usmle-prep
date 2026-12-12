import React, { useState, useEffect, useRef } from "react"

const BlockTimer = ({ duration = 75 * 60, onComplete, onWarning }) => {
  const [secondsRemaining, setSecondsRemaining] = useState(duration)
  const [showWarning, setShowWarning] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(timerRef.current)
          onComplete()
          return 0
        }
        const newTime = prev - 1

        // Warn at 10 minutes remaining
        if (newTime === 10 * 60) {
          setShowWarning(true)
        }

        return newTime
      })
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [duration, onComplete])

  const minutes = Math.floor(secondsRemaining / 60)
  const seconds = secondsRemaining % 60
  const progressPercent = ((duration - secondsRemaining) / duration) * 100

  return (
    <div className="relative w-full bg-gray-200 rounded-full h-8">
      <div
        className={`
          absolute left-0 top-0 bottom-0 transition-all duration-750 ease-out
          bg-red-600 ${showWarning ? "animate-pulse" : ""} rounded-full
          w-full ${progressPercent}%
        `}
        role="timer"
        aria-live="polite"
        aria-atomic="true"
      />
      <div className="absolute right-0 top-0 bottom-0 w-1 bg-gray-300 rounded-full">
        <div className="absolute left-1/2 -translate-x-1/2 transform -translate-x-1/2 text-xs text-gray-600 flex items-center justify-center w-6 h-6 rounded-full bg-white">
          {minutes}:{seconds < 10 ? "0" : ""}{seconds}
        </div>
      </div>
    </div>
  )
}

BlockTimer.defaultProps = {
  duration: 75 * 60,
  onComplete: () => {},
  onWarning: () => {},
}

export default BlockTimer