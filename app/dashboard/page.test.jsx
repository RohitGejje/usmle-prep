import { render, screen } from '@testing-library/react'
import DashboardPage from './page'

beforeEach(() => window.localStorage.clear())

test('shows an empty state with a link to start an exam', () => {
  render(<DashboardPage />)
  expect(screen.getByText('No attempts yet.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start Mock Exam' })).toHaveAttribute('href', '/exam')
})

test('shows the latest score and breakdowns', () => {
  window.localStorage.setItem(
    'usmle-prep:attempts',
    JSON.stringify([
      {
        total: 4, answered: 4, correct: 3, flagged: 1, percent: 75,
        bySystem: { Renal: { correct: 1, total: 2 }, Cardiovascular: { correct: 2, total: 2 } },
        byDiscipline: { Nephrology: { correct: 1, total: 2 } },
        finishedAt: '2026-12-19T10:00:00.000Z', secondsUsed: 600,
      },
    ])
  )
  render(<DashboardPage />)
  expect(screen.getByText('75%')).toBeInTheDocument()
  expect(screen.getByText('Renal')).toBeInTheDocument()
  expect(screen.getByText('By discipline')).toBeInTheDocument()
})
