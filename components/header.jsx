import React from 'react'
import Link from 'next/link'

// NBME-style gray header. `subtitle` is shown next to the logo; `children` go on the right.
/** @param {{ subtitle?: string, children?: import('react').ReactNode }} props */
export default function Header({ subtitle = '', children = null }) {
  return (
    <header className="bg-gray-700 border-b border-gray-800 text-white">
      <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg font-bold no-underline text-white">
            USMLE Prep
          </Link>
          {subtitle ? <span className="text-sm text-gray-300">{subtitle}</span> : null}
        </div>
        <div className="flex items-center gap-3">{children}</div>
      </div>
    </header>
  )
}
