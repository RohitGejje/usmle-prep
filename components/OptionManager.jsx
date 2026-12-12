import React, { useState } from "react"

const Option = ({ option, onSelect, onFlag, isFlagged, isStrikethrough }) => {
  const [selected, setSelected] = useState(false)
  const [flagged, setFlagged] = useState(isFlagged)

  const handleClick = () => {
    setSelected(true)
    onSelect(option)
  }

  const handleFlag = () => {
    setFlagged(!flagged)
    onFlag(option, !flagged)
  }

  return (
    <div
      className={`
        group bg-white border border-gray-300 rounded p-4 cursor-pointer
        transition-colors duration-200
        ${selected ? "bg-gray-100 border-blue-500" : ""}
        ${isStrikethrough ? "line-through text-gray-400" : ""}
      `}
      onClick={handleClick}
    >
      <span className="option-label block mb-2">{option}</span>
      {isStrikethrough && (
        <button
          onClick={handleFlag}
          className={`
            float-right text-xs text-gray-400 hover:text-red-500
            transition-colors duration-150
            ${flagged ? "text-red-500" : ""}
          `}
          aria-label={flagged ? "Remove flag" : "Flag for review"}
        >
          {flagged ? "★" : "☆"}
        </button>
      )}
    </div>
  )
}

const OptionManager = ({
  options,
  onSelect,
  onFlag,
  initialStrikethrough = false,
}) => {
  const [flaggedOptions, setFlaggedOptions] = useState([])

  return (
    <div className="space-y-3">
      {options.map((opt, i) => (
        <Option
          key={opt}
          option={opt}
          onSelect={onSelect}
          onFlag={onFlag}
          isFlagged={flaggedOptions.includes(opt)}
          isStrikethrough={initialStrikethrough}
        />
      ))}
    </div>
  )
}

export default OptionManager