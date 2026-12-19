'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Header from '@/components/header'
import { loadAttempts, percent } from '@/lib/scoring'

type Bucket = { correct: number; total: number }
type Attempt = {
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
  if (p >= 70) return 'bg-green-500'
  if (p >= 50) return 'bg-yellow-400'
  return 'bg-red-500'
}

function Breakdown({ title, data }: { title: string; data: Record<string, Bucket> }) {
  // Weakest areas first
  const rows = Object.entries(data).sort(
    (a, b) => percent(a[1].correct, a[1].total) - percent(b[1].correct, b[1].total)
  )
  return (
    <section className="rounded-lg border border-gray-300 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-gray-800">{title}</h2>
      <div className="space-y-3">
        {rows.map(([name, b]) => {
          const p = percent(b.correct, b.total)
          return (
            <div key={name}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-gray-800">{name}</span>
                <span className="shrink-0 text-xs text-gray-500 tabular">
                  {b.correct}/{b.total} · <span className="font-semibold text-gray-700">{p}%</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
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
    <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-0.5 text-xl font-bold text-gray-900 tabular">{value}</p>
      {sub ? <p className="text-xs text-gray-500">{sub}</p> : null}
    </div>
  )
}

export default function DashboardPage() {
  const [attempts, setAttempts] = useState<Attempt[] | null>(null)

  useEffect(() => {
    setAttempts(loadAttempts() as Attempt[])
  }, [])

  const latest = attempts && attempts.length > 0 ? attempts[0] : null

  return (
    <div className="min-h-screen bg-[#eef1f5]">
      <Header subtitle="Dashboard" />
      <main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
        {attempts === null ? (
          <p className="text-gray-500">Loading…</p>
        ) : !latest ? (
          <section className="rounded-lg border border-gray-300 bg-white p-10 text-center">
            <p className="mb-4 text-gray-700">No attempts yet.</p>
            <Link
              href="/exam"
              className="inline-block rounded-md bg-[#1d6fd6] px-5 py-2 font-medium text-white hover:bg-[#165aae]"
            >
              Start Mock Exam
            </Link>
          </section>
        ) : (
          <>
            <section className="rounded-lg border border-gray-300 bg-white p-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-500">Overall score · latest attempt</p>
                  <p className="mt-1 text-5xl font-bold tracking-tight text-gray-900 tabular">
                    {latest.percent}%
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {latest.correct} of {latest.total} correct
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:w-72">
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
              <section className="rounded-lg border border-gray-300 bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold text-gray-800">Previous attempts</h2>
                <ul className="divide-y divide-gray-100 text-sm">
                  {attempts.slice(1).map((a) => (
                    <li key={a.finishedAt} className="flex items-center justify-between py-2">
                      <span className="text-gray-600">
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

            <Link
              href="/exam"
              className="inline-block rounded-md bg-[#1d6fd6] px-5 py-2 font-medium text-white hover:bg-[#165aae]"
            >
              Take another block
            </Link>
          </>
        )}
      </main>
    </div>
  )
}
