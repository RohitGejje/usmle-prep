import Link from 'next/link'

const features = [
  { label: 'Timed blocks', detail: '75-minute pace per 40 questions' },
  { label: 'Strikethrough', detail: 'Cross out options while you think' },
  { label: 'Flag for review', detail: 'Mark and revisit before you end' },
  { label: 'Score breakdown', detail: 'By system and discipline' },
  { label: 'Official questions', detail: '844 official questions, USMLE sample sets 2020–2026' },
  { label: 'Three exams', detail: 'Step 1 · Step 2 CK · Step 3' },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-[#eef1f5]">
      <div className="h-1.5 w-full bg-[#1d6fd6]" />

      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-600">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1d6fd6]" />
          NBME-style practice
        </span>

        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          USMLE Mock Test Platform
        </h1>
        <p className="mt-4 max-w-xl text-lg text-gray-600">
          A quiet, distraction-free exam room. Timed blocks, strikethrough, flag-for-review,
          and a score breakdown the moment you finish.
        </p>

        <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/exam"
            className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#1d6fd6] px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-[#165aae]"
          >
            Start Mock Exam
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex flex-1 items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-900 transition-colors hover:bg-gray-50"
          >
            View Dashboard
          </Link>
        </div>

        <div className="mt-16 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.label} className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm font-semibold text-gray-900">{f.label}</p>
              <p className="mt-0.5 text-sm text-gray-500">{f.detail}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-xs text-gray-400">
          Built with Next.js 14, Supabase, and free AI models
        </p>
      </div>
    </main>
  )
}
