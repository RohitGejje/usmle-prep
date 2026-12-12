import React, { useState } from "react"

const QuestionStatusBadge = ({ status }) => {
  const statuses = {
    answered: { label: "Answered", class: "bg-green-100 text-green-800" },
    flagged: { label: "Flagged", class: "bg-yellow-100 text-yellow-800" },
    skipped: { label: "Skipped", class: "bg-gray-100 text-gray-700" },
  }

  const s = statuses[status] || statuses.skipped

  return (
    <span className={`inline px-2 py-0.5 rounded text-xs font-medium ${s.class}`}>
      {s.label}
    </span>
  )
}

const ReviewGrid = ({
  totalQuestions,
  answeredCount,
  flaggedCount,
  skippedCount,
  onReviewModeToggle,
  isReviewMode,
}) => {
  const [mode, setMode] = useState(isReviewMode ? "review" : "exam")

  const toggleMode = () => {
    setMode(mode === "review" ? "exam" : "review")
    onReviewModeToggle(mode === "review")
  }

  return (
    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
      <div className="flex items-center gap-4">
        <QuestionStatusBadge status="answered" />
        <span className="text-sm text-gray-600">
          {answeredCount} answered
        </span>
        <QuestionStatusBadge status="flagged" />
        <span className="text-gray-600 ml-2">
          {flaggedCount} flagged
        </span>
        <QuestionStatusBadge status="skipped" />
        <span className="text-gray-600 ml-2">
          {skippedCount} skipped
        </span>
      </div>

      <button
        onClick={toggleMode}
        className="text-sm hover:text-gray-700 transition-colors"
        aria-pressed={mode === "review"}
      >
        {mode === "review" ? "Exit Review" : "Review Mode"}
      </button>
    </div>
  )
}

ReviewGrid.defaultProps = {
  totalQuestions: 0,
  answeredCount: 0,
  flaggedCount: 0,
  skippedCount: 0,
  onReviewModeToggle: () => {},
  isReviewMode: false,
}

export default ReviewGrid