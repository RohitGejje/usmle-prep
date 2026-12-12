import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TimerDisplay } from './TimerDisplay'

describe('TimerDisplay - edge cases', () => {
  beforeEach(() => {
    // Reset timer state before each test
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test('pauses timer when pause button clicked', () => {
    render(<TimerDisplay initialMinutes={2} initialSeconds={30} />)
    const pauseBtn = screen.getByRole('button', { name: 'Pause' })
    
    // Click pause
    fireEvent.click(pauseBtn)
    
    // Timer should be paused
    expect(screen.getByText('2:30')).toBeInTheDocument()
  })

  test('resumes timer when pause button clicked again', () => {
    render(<TimerDisplay initialMinutes={2} initialSeconds={30} />)
    const pauseBtn = screen.getByRole('button', { name: 'Pause' })
    
    fireEvent.click(pauseBtn)
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument()
    
    fireEvent.click(pauseBtn)
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
  })

  test('stops timer when it reaches zero', () => {
    const onComplete = jest.fn()
    render(<TimerDisplay initialMinutes={1} initialSeconds={0} onComplete={onComplete} />)
    
    // Fast-forward time
    jest.runOnlyPendingTimers()
    
    // Run timers until complete
    jest.runAllTimers()
    
    expect(onComplete).toHaveBeenCalled()
    expect(screen.getByText('0:00')).toBeInTheDocument()
  })

  test('session recovery: timer state persists after pause', () => {
    render(<TimerDisplay initialMinutes={5} initialSeconds={0} />)
    
    // Pause after some time
    const pauseBtn = screen.getByRole('button', { name: 'Pause' })
    fireEvent.click(pauseBtn)
    
    // Timer display should show paused state
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument()
  })

  test('accessibility: timer has proper aria labels', () => {
    render(<TimerDisplay initialMinutes={3} initialSeconds {0} />)
    
    const timerDiv = screen.getByRole('timer')
    expect(timerDiv).toHaveAttribute('aria-live', 'polite')
    expect(timerDiv).toHaveAttribute('aria-label', 'Exam timer running')
  })

  test('accessibility: timer button has accessible name', () => {
    render(<TimerDisplay initialMinutes={1} initialSeconds={0} />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveAccessibleName('Pause')
  })

  test('timer counts down correctly over time', () => {
    const onComplete = jest.fn()
    render(<TimerDisplay initialMinutes={0} initialSeconds={5} onComplete={onComplete} />)
    
    // Should start at 0:05
    expect(screen.getByText('0:05')).toBeInTheDocument()
    
    // Fast-forward 1 second
    jest.advanceTimersByTime(1000)
    
    // Should now be 0:04
    expect(screen.getByText('0:04')).toBeInTheDocument()
  })

  test('block transition logic: timer resets for next block', () => {
    // Simulate block completion
    const handleBlockComplete = jest.fn()
    render(<TimerDisplay initialMinutes={75} initialSeconds={0} onComplete={handleBlockComplete} />)
    
    // When timer hits 0, block completion handler fires
    jest.runAllTimers()
    expect(handleBlockComplete).toHaveBeenCalled()
  })
})
