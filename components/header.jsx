import React from 'react'
import Link from 'next/link'

// Shared top bar for the app pages. `subtitle` sits next to the logo; `children` render on the right.
/** @param {{ subtitle?: string, children?: import('react').ReactNode }} props */
export default function Header({ subtitle = '', children = null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-slate-900 no-underline"
          >
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#004976] text-[11px] font-black text-white">
              US
            </span>
            <span className="hidden sm:inline">USMLE Prep</span>
          </Link>
          {subtitle ? (
            <>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="truncate text-sm text-slate-500">{subtitle}</span>
            </>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">{children}</div>
      </div>
    </header>
  )
}
