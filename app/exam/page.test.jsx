import { render, screen, fireEvent, within } from '@testing-library/react'
import ExamPage from './page'
import questions from '@/data/questions.json'

const push = jest.fn()
jest.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
// Deterministic block for tests: the first 40 questions in bank order.
jest.mock('@/lib/exam-block', () => ({
  ...jest.requireActual('@/lib/exam-block'),
  pickBlock: (qs) => qs.slice(0, 40),
}))

beforeEach(() => {
  push.mockClear()
  window.localStorage.clear()
})

test('shows the first question of a block with its options and a running timer', () => {
  render(<ExamPage />)
  expect(screen.getByText(questions[0].stem)).toBeInTheDocument()
  expect(screen.getAllByRole('radio')).toHaveLength(Object.keys(questions[0].options).length)
  expect(screen.getByRole('timer', { name: /Time remaining/ })).toBeInTheDocument()
})

test('top bar shows the question counter', () => {
  render(<ExamPage />)
  expect(screen.getByText('1 / 40')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: /Answered questions/i })).toBeInTheDocument()
})

test('can select, strikeout, mark and navigate between questions', () => {
  render(<ExamPage />)
  fireEvent.click(screen.getAllByRole('radio')[1])
  expect(screen.getAllByRole('radio')[1]).toBeChecked()

  fireEvent.click(screen.getByRole('button', { name: 'Strikeout/Eliminate A text' }))
  expect(screen.getByRole('button', { name: 'Strikeout/Eliminate A text' })).toHaveAttribute(
    'aria-pressed',
    'true'
  )

  fireEvent.click(screen.getByRole('checkbox', { name: /Mark Question/i }))
  expect(screen.getByRole('checkbox', { name: /Mark Question/i })).toBeChecked()

  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  expect(screen.getByText(questions[1].stem)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(screen.getByText(questions[0].stem)).toBeInTheDocument()
})

test('the question palette opens and jumps to another question', () => {
  render(<ExamPage />)
  fireEvent.click(screen.getByRole('button', { name: /Question palette/i }))
  const dialog = screen.getByRole('dialog', { name: 'Question palette' })
  expect(within(dialog).getAllByRole('button', { name: /^Question \d+/ })).toHaveLength(40)

  fireEvent.click(within(dialog).getByRole('button', { name: /Question 3, unanswered/i }))
  expect(screen.getByText(questions[2].stem)).toBeInTheDocument()
  expect(screen.queryByRole('dialog', { name: 'Question palette' })).not.toBeInTheDocument()
})

test('ending the block warns about unanswered items and goes to the dashboard', () => {
  render(<ExamPage />)
  const correctIndex = Object.keys(questions[0].options).indexOf(questions[0].correct_answer)
  fireEvent.click(screen.getAllByRole('radio')[correctIndex])

  fireEvent.click(screen.getByRole('button', { name: 'End Block' }))
  const dialog = screen.getByRole('alertdialog')
  expect(within(dialog).getByText(/Number of unanswered items in this block/i)).toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: 'End Block' }))

  expect(push).toHaveBeenCalledWith('/dashboard')
  const saved = JSON.parse(window.localStorage.getItem('usmle-prep:attempts'))
  expect(saved[0]).toMatchObject({ total: 40, answered: 1, correct: 1 })
})

test('notes dialog saves a note and shows it in the question palette', () => {
  render(<ExamPage />)
  fireEvent.click(screen.getByRole('button', { name: /Notes/i }))
  const dialog = screen.getByRole('dialog', { name: 'Notes' })
  fireEvent.change(within(dialog).getByLabelText('Notes'), { target: { value: 'look at this again' } })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Save and Close' }))

  fireEvent.click(screen.getByRole('button', { name: /Question palette/i }))
  expect(screen.getByLabelText(/Question 1, unanswered, has note/i)).toBeInTheDocument()
})

test('settings can switch to the NBME replica interface and back', () => {
  render(<ExamPage />)
  // default is the modern interface
  expect(screen.getByText('1 / 40')).toBeInTheDocument()
  expect(screen.queryByText(/Item: 1 of 40/)).not.toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
  fireEvent.click(screen.getByRole('menuitem', { name: /Interface/i }))
  fireEvent.click(screen.getByRole('button', { name: 'NBME' }))

  expect(screen.getByText(/Item: 1 of 40/)).toBeInTheDocument()
  expect(screen.getByText(/Block: 1 of 1/)).toBeInTheDocument()
  expect(window.localStorage.getItem('usmle-prep:exam-mode')).toBe('nbme')

  // and back to modern
  fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
  fireEvent.click(screen.getByRole('menuitem', { name: /Interface/i }))
  fireEvent.click(screen.getByRole('button', { name: 'Modern' }))
  expect(screen.getByText('1 / 40')).toBeInTheDocument()
  expect(window.localStorage.getItem('usmle-prep:exam-mode')).toBe('modern')
})
