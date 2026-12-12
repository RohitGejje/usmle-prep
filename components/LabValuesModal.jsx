import React, { useState } from "react"

const LabValuesModal = ({ isOpen, onClose, labData }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseDown = (e) => {
      setDragging(true)
      setOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      })
    }

    const handleMouseMove = (e) => {
      if (!dragging) return
      setPosition({
        x: e.clientX - offset.x,
        y: e.clientY - offset.y,
      })
    }

    const handleMouseUp = () => setDragging(false)
    const handleMouseLeave = () => setDragging(false)

    document.addEventListener("mousedown", handleMouseDown)
    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
    document.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      document.removeEventListener("mousedown", handleMouseDown)
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [dragging, position, offset])

  if (!isOpen) {
    onClose()
    return null
  }

  const { x, y } = position

  return (
    <div
      className="fixed z-50"
      style={{ left: x, top: y }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div
        className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full border border-gray-200"
        style={{ transform: `translateX(-50%) translateY(-50%)` }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text font-medium">Lab Values</span>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {labData.map((lab, i) => (
            <div key={lab.name} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{lab.name}</span>
                <span className="text-gray-500">{lab.unit}</span>
              </div>
              <div>
                <span className="font-medium">{lab.value}</span>
                <span className="text-xs text-gray-400">{lab.reference_range}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

LabValuesModal.defaultProps = {
  isOpen: false,
  onClose: () => {},
  labData: [],
}

export default LabValuesModal