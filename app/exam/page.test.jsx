import { render, screen, fireEvent } from '@testing-library/react'
import ExamPage from './page'
import questions from '@/data/questions.json'

const push = jest.fn()
jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

beforeEach(() => {
  push.mockClear()
  window.localStorage.clear()
})

test('shows the first question with its options and a running timer', () => {
  render(<ExamPage />)
  expect(screen.getByText(questions[0].stem)).toBeInTheDocument()
  expect(screen.getAllByRole('radio')).toHaveLength(Object.keys(questions[0].options).length)
  expect(screen.getByRole('timer', { name: /Time remaining/ })).toBeInTheDocument()
})

test('can select, cross out, flag and navigate between questions', () => {
  render(<ExamPage />)
  fireEvent.click(screen.getAllByRole('radio')[1])
  expect(screen.getAllByRole('radio')[1]).toHaveAttribute('aria-checked', 'true')

  fireEvent.click(screen.getByRole('button', { name: 'Cross out option A' }))
  expect(screen.getByRole('button', { name: 'Restore option A' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Flag for review' }))
  expect(screen.getByRole('button', { name: 'Remove flag' })).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByText(questions[1].stem)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(screen.getByText(questions[0].stem)).toBeInTheDocument()
})

test('ending the block scores the answers, saves the attempt and goes to the dashboard', () => {
  render(<ExamPage />)
  const correctIndex = Object.keys(questions[0].options).indexOf(questions[0].correct_answer)
  fireEvent.click(screen.getAllByRole('radio')[correctIndex])

  fireEvent.click(screen.getByRole('button', { name: 'End Block' }))
  fireEvent.click(screen.getByRole('button', { name: 'Yes, end block' }))

  expect(push).toHaveBeenCalledWith('/dashboard')
  const saved = JSON.parse(window.localStorage.getItem('usmle-prep:attempts'))
  expect(saved[0]).toMatchObject({ total: questions.length, answered: 1, correct: 1 })
})
