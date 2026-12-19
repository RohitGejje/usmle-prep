import { render, screen, fireEvent, act } from '@testing-library/react'
import { TimerDisplay } from './TimerDisplay'

describe('TimerDisplay', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  test('counts down every second', () => {
    render(<TimerDisplay initialMinutes={2} initialSeconds={30} />)
    expect(screen.getByText('02:30')).toBeInTheDocument()
    act(() => {
      jest.advanceTimersByTime(5000)
    })
    expect(screen.getByText('02:25')).toBeInTheDocument()
  })

  test('pause freezes the clock and resume restarts it', () => {
    const onPause = jest.fn()
    const onResume = jest.fn()
    render(<TimerDisplay initialMinutes={2} initialSeconds={30} onPause={onPause} onResume={onResume} />)

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(onPause).toHaveBeenCalledTimes(1)
    act(() => {
      jest.advanceTimersByTime(5000)
    })
    expect(screen.getByText('02:30')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Resume' }))
    expect(onResume).toHaveBeenCalledTimes(1)
    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(screen.getByText('02:27')).toBeInTheDocument()
  })

  test('calls onComplete once at zero and hides the pause button', () => {
    const onComplete = jest.fn()
    render(<TimerDisplay initialMinutes={1} initialSeconds={0} onComplete={onComplete} />)
    act(() => {
      jest.advanceTimersByTime(65000)
    })
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(screen.getByText('00:00')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  test('exposes accessible timer labels', () => {
    render(<TimerDisplay initialMinutes={3} initialSeconds={0} />)
    const timer = screen.getByRole('timer')
    expect(timer).toHaveAttribute('aria-live', 'polite')
    expect(timer).toHaveAttribute('aria-label', 'Exam timer running')
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(timer).toHaveAttribute('aria-label', 'Exam timer paused')
  })
})
