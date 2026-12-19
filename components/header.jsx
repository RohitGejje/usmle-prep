import React from 'react'
import Link from 'next/link'

// NBME-style exam header. `subtitle` sits next to the logo; `children` render on the right.
/** @param {{ subtitle?: string, children?: import('react').ReactNode }} props */
export default function Header({ subtitle = '', children = null }) {
  return (
    <header className="sticky top-0 z-40 bg-[#2f3744] text-white shadow-[0_1px_0_rgba(0,0,0,0.35)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-wide text-white no-underline"
          >
            <span className="grid h-7 w-7 place-items-center rounded bg-[#1d6fd6] text-[11px] font-black">
              M
            </span>
            <span className="hidden sm:inline">USMLE Prep</span>
          </Link>
          {subtitle ? (
            <span className="truncate text-[13px] text-gray-300">{subtitle}</span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">{children}</div>
      </div>
    </header>
  )
}
