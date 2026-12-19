'use client'
import React, { useEffect, useRef, useState } from 'react'
import { DEFAULT_LAB_VALUES } from '@/lib/labValues'

// Draggable lab-values panel (drag by the title bar, Esc to close).
/** @param {{ isOpen: boolean, onClose: () => void, labData?: { name: string, value: string, unit: string }[] }} props */
export default function LabValuesModal({ isOpen, onClose, labData = DEFAULT_LAB_VALUES }) {
  const [pos, setPos] = useState({ x: 80, y: 80 })
  const drag = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const onMove = (e) => {
      if (!drag.current) return
      setPos({ x: e.clientX - drag.current.dx, y: e.clientY - drag.current.dy })
    }
    const onUp = () => {
      drag.current = null
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-label="Lab values"
      className="fixed z-50 w-96 max-w-[95vw] bg-white rounded shadow-2xl border border-gray-400 text-gray-900"
      style={{ left: pos.x, top: pos.y }}
    >
      <div
        className="flex items-center justify-between px-4 py-2 bg-gray-700 text-white rounded-t cursor-move select-none"
        onMouseDown={(e) => {
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
        }}
      >
        <span className="font-medium">Lab Values</span>
        <button type="button" onClick={onClose} aria-label="Close lab values" className="px-2 hover:text-gray-300">
          ✕
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto p-3">
        <table className="w-full text-sm">
          <tbody>
            {labData.map((lab) => (
              <tr key={lab.name} className="border-b border-gray-100">
                <td className="py-1 pr-2 text-gray-700">{lab.name}</td>
                <td className="py-1 pr-2 font-medium">{lab.value}</td>
                <td className="py-1 text-gray-500">{lab.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-gray-500">Approximate values; verify against the official NBME sheet.</p>
      </div>
    </div>
  )
}
