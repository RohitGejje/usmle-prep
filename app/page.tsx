import Link from 'next/link'

const stats = [
  { value: '844', label: 'official questions' },
  { value: '40', label: 'questions per block' },
  { value: '75 min', label: 'per block' },
  { value: '3', label: 'exam forms' },
]

const features = [
  {
    title: 'Timed blocks',
    detail: '75 minutes per 40 questions — the real NBME pace.',
    icon: (
      <path d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    ),
  },
  {
    title: 'Strikethrough',
    detail: 'Cross out options while you think.',
    icon: <path d="M4 12h16M6 6l12 12M18 6 6 18" />,
  },
  {
    title: 'Mark for review',
    detail: 'Flag a question and jump straight back to it.',
    icon: <path d="M5 21V4m0 0 9 3-9 3M5 4c3-1 6 1 9 2M5 21h6" />,
  },
  {
    title: 'Score breakdown',
    detail: 'By system and discipline the moment you finish.',
    icon: <path d="M4 20V10m6 10V4m6 16v-7m5 7H3" />,
  },
  {
    title: 'Official questions',
    detail: '844 questions from the USMLE sample sets, 2020–2026.',
    icon: <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2V5Zm4 0h8M8 9h8" />,
  },
  {
    title: 'Three exams',
    detail: 'Step 1 · Step 2 CK · Step 3.',
    icon: <path d="M12 3 3 8l9 5 9-5-9-5Zm-7 9 7 4 7-4M5 16l7 4 7-4" />,
  },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-900">
      {/* top nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-slate-900 no-underline">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#004976] text-[11px] font-black text-white">
              US
            </span>
            <span className="text-sm">USMLE Prep</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/dashboard"
              className="rounded-md px-3 py-1.5 text-slate-600 no-underline transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Dashboard
            </Link>
            <Link
              href="/exam"
              className="rounded-md bg-[#004976] px-3.5 py-1.5 font-medium text-white no-underline transition-colors hover:bg-[#003a5f]"
            >
              Start exam
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* hero */}
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            NBME-style practice
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Practice for USMLE like it&apos;s the real thing.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            A quiet, distraction-free exam room with the NBME interface, timed blocks and a
            score breakdown the moment you finish.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/exam"
              className="inline-flex w-full items-center justify-center rounded-lg bg-[#004976] px-6 py-3 font-medium text-white no-underline shadow-sm transition-colors hover:bg-[#003a5f] sm:w-auto"
            >
              Start mock exam
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 font-medium text-slate-800 no-underline transition-colors hover:bg-slate-50 sm:w-auto"
            >
              View dashboard
            </Link>
          </div>

          {/* stats */}
          <dl className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col rounded-xl border border-slate-200 bg-white px-3 py-4 shadow-sm">
                <dt className="order-2 mt-0.5 text-xs text-slate-500">{s.label}</dt>
                <dd className="order-1 text-2xl font-bold tracking-tight text-slate-900">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* features */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e8f0f6] text-[#004976]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[18px] w-[18px]"
                    aria-hidden="true"
                  >
                    {f.icon}
                  </svg>
                </span>
                <h2 className="mt-3 text-sm font-semibold text-slate-900">{f.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>USMLE Prep · practice with official USMLE sample questions</span>
          <span>Not affiliated with NBME or the USMLE program.</span>
        </div>
      </footer>
    </div>
  )
}
