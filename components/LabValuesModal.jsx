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
      className="fixed z-50 w-96 max-w-[95vw] overflow-hidden rounded-lg border border-gray-300 bg-white text-gray-900 shadow-2xl"
      style={{ left: pos.x, top: pos.y }}
    >
      <div
        className="flex cursor-move select-none items-center justify-between bg-[#2f3744] px-4 py-2.5 text-white"
        onMouseDown={(e) => {
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
        }}
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Lab Values
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lab values"
          className="grid h-7 w-7 place-items-center rounded text-gray-300 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto p-3">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-[11px] uppercase tracking-wide text-gray-500">
              <th className="py-1.5 pr-2 font-medium">Test</th>
              <th className="py-1.5 pr-2 font-medium">Value</th>
              <th className="py-1.5 font-medium">Units</th>
            </tr>
          </thead>
          <tbody>
            {labData.map((lab) => (
              <tr key={lab.name} className="border-b border-gray-100 last:border-0">
                <td className="py-1.5 pr-2 text-gray-700">{lab.name}</td>
                <td className="py-1.5 pr-2 font-semibold tabular">{lab.value}</td>
                <td className="py-1.5 text-gray-500">{lab.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-gray-500">Reference values for practice use — always verify against the official reference range.</p>
      </div>
    </div>
  )
}
