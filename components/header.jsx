import React from "react"
import Link from "next/link"

const Header = () => {
  return (
    <header className="bg-gray-800 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="no-underline">
              <span className="text-xl font-bold text-white">USMLE Prep</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              Block{' '}
              <span className="font-medium text-white" id="block-indicator">1</span>{' '}
              of 7
            </span>

            <div className="w-px h-6 bg-gray-700 mx-2"></div>
            <span className="text-sm text-gray-400">Flag</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header