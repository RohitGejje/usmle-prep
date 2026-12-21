'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

/** Header control: "Sign in" link, or the signed-in email + Sign out. */
export default function AuthMenu() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (!supabase) return undefined
    let alive = true
    supabase.auth.getUser().then(({ data }) => {
      if (alive) setUser(data?.user ?? null)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  if (!supabase) return null

  if (!user) {
    return (
      <Link
        href="/login"
        className="rounded-md px-3 py-1.5 text-sm text-slate-600 no-underline transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        Sign in
      </Link>
    )
  }

  return (
    <span className="flex items-center gap-2">
      <span className="hidden text-xs text-slate-500 sm:inline">{user.email}</span>
      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="rounded-md px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        Sign out
      </button>
    </span>
  )
}
