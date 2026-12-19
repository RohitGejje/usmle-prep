'use client'
import React from 'react'
import { Icon, formatClock } from './TopBar'

/**
 * NBME bottom bar: Block / Day time remaining, Lock, End Block.
 */
export default function BottomBar({ remaining, dayRemaining, onLock, onEndBlock }) {
  return (
    <footer className="nbme-bottombar">
      <div className="nbme-timerbox" role="timer" aria-label={`Time remaining ${formatClock(remaining)}`}>
        <div>
          <span className="nbme-timerlabel">Block Time Remaining:</span>{' '}
          <span data-testid="block-time">{formatClock(remaining)}</span>
        </div>
        <div>
          <span className="nbme-timerlabel">Day Time Remaining:</span>{' '}
          <span data-testid="day-time">{formatClock(dayRemaining)}</span>
        </div>
      </div>

      <button type="button" className="nbme-lockbtn" onClick={onLock} aria-label="Lock">
        <Icon name="lock" size={16} />
        <span>Lock</span>
      </button>

      <button
        type="button"
        className="nbme-endbtn"
        onClick={onEndBlock}
        aria-label="End Block"
        title="End Block"
      >
        <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="xOctagon" size={22} className="x-octagon" style={{ color: 'red', fill: 'red' }} />
          <svg
            width="10"
            height="10"
            viewBox="0 0 16 16"
            aria-hidden="true"
            style={{ position: 'absolute', fill: '#fff' }}
          >
            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
          </svg>
        </span>
        <span>End Block</span>
      </button>
    </footer>
  )
}
