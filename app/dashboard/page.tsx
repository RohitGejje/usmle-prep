'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import Header from '@/components/header'
import AuthMenu from '@/components/auth-menu'
import { loadAttempts, percent } from '@/lib/scoring'
import { supabase } from '@/lib/supabase'
import { fetchAttemptsFromSupabase } from '@/lib/attempts'

type Bucket = { correct: number; total: number }
type Attempt = {
  id?: string
  total: number
  answered: number
  correct: number
  flagged: number
  percent: number
  bySystem: Record<string, Bucket>
  byDiscipline: Record<string, Bucket>
  finishedAt: string
  secondsUsed: number
}

function barColor(p: number) {
  if (p >= 70) return 'bg-emerald-500'
  if (p >= 50) return 'bg-amber-400'
  return 'bg-red-500'
}

function Breakdown({ title, data }: { title: string; data: Record<string, Bucket> }) {
  // Weakest areas first
  const rows = Object.entries(data).sort(
    (a, b) => percent(a[1].correct, a[1].total) - percent(b[1].correct, b[1].total)
  )
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 text-sm font-semibold text-slate-900">{title}</h2>
      <div className="space-y-3.5">
        {rows.map(([name, b]) => {
          const p = percent(b.correct, b.total)
          return (
            <div key={name}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{name}</span>
                <span className="shrink-0 text-xs text-slate-500 tabular">
                  {b.correct}/{b.total} · <span className="font-semibold text-slate-700">{p}%</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className={`h-2 rounded-full ${barColor(p)}`} style={{ width: `${p}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-lg font-bold leading-tight text-slate-900 tabular">{value}</p>
      {sub ? <p className="text-[11px] text-slate-500">{sub}</p> : null}
    </div>
  )
}

export default function DashboardPage() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null)
  const [synced, setSynced] = useState(false)

  const load = useCallback(async () => {
    if (!supabase) {
      setAttempts(loadAttempts() as Attempt[])
      return
    }
    try {
      const remote = await fetchAttemptsFromSupabase()
      if (remote) {
        setAttempts(remote as Attempt[])
        setSynced(true)
      } else {
        // Signed out → local-only history
        setAttempts(loadAttempts() as Attempt[])
        setSynced(false)
      }
    } catch {
      setAttempts(loadAttempts() as Attempt[])
      setSynced(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Reload when the user signs in / signs out (the header AuthMenu triggers it)
  useEffect(() => {
    if (!supabase) return undefined
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') load()
    })
    return () => sub.subscription.unsubscribe()
  }, [load])

  const latest = attempts && attempts.length > 0 ? attempts[0] : null

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <Header subtitle="Dashboard">
        <AuthMenu />
      </Header>
      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {synced ? (
          <p className="text-xs text-slate-500">History synced to your account — available on every device.</p>
        ) : supabase ? (
          <p className="text-xs text-slate-500">
            <Link href="/login" className="font-medium text-[#004976] underline">
              Sign in
            </Link>{' '}
            to keep your exam history on every device.
          </p>
        ) : null}
        {attempts === null ? (
          <p className="text-slate-500">Loading…</p>
        ) : !latest ? (
          <section className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-lg font-semibold text-slate-900">No attempts yet.</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Take a timed 40-question block and your score breakdown will show up here.
            </p>
            <Link
              href="/exam"
              className="mt-6 inline-flex items-center rounded-lg bg-[#004976] px-5 py-2.5 font-medium text-white no-underline transition-colors hover:bg-[#003a5f]"
            >
              Start Mock Exam
            </Link>
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Latest attempt
                  </p>
                  <p className="mt-1 text-5xl font-bold tracking-tight text-slate-900 tabular">
                    {latest.percent}%
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {latest.correct} of {latest.total} correct
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:w-80">
                  <Stat label="Answered" value={String(latest.answered)} sub={`of ${latest.total}`} />
                  <Stat label="Flagged" value={String(latest.flagged)} />
                  <Stat
                    label="Time used"
                    value={`${Math.round(latest.secondsUsed / 60)} min`}
                  />
                  <Stat
                    label="Finished"
                    value={new Date(latest.finishedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  />
                </div>
              </div>
            </section>

            <div className="grid gap-5 md:grid-cols-2">
              <Breakdown title="By system" data={latest.bySystem} />
              <Breakdown title="By discipline" data={latest.byDiscipline} />
            </div>

            {attempts.length > 1 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <h2 className="mb-2 text-sm font-semibold text-slate-900">Previous attempts</h2>
                <ul className="divide-y divide-slate-100 text-sm">
                  {attempts.slice(1).map((a) => (
                    <li key={a.id ?? a.finishedAt} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="text-slate-600">
                        {new Date(a.finishedAt).toLocaleString()}
                      </span>
                      <span className="flex items-center gap-2 font-semibold tabular">
                        <span
                          className={`h-2 w-2 rounded-full ${barColor(a.percent)}`}
                          aria-hidden="true"
                        />
                        {a.percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/exam"
                className="inline-flex items-center justify-center rounded-lg bg-[#004976] px-5 py-2.5 font-medium text-white no-underline transition-colors hover:bg-[#003a5f]"
              >
                Take another block
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-800 no-underline transition-colors hover:bg-slate-50"
              >
                Back to home
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
