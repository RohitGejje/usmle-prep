export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">USMLE Mock Test Platform</h1>
        <p className="text-lg text-gray-600 mb-8">
          NBME-authentic practice exams for USMLE preparation
        </p>
        <div className="space-y-4">
          <a
            href="/exam"
            className="inline-block w-full max-w-md px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Start Mock Exam
          </a>
          <a
            href="/dashboard"
            className="inline-block w-full max-w-md px-6 py-3 bg-gray-100 text-gray-900 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            View Dashboard
          </a>
        </div>
        <div className="mt-12 text-sm text-gray-500">
          <p>Built with Next.js 14, Supabase, and free AI models</p>
        </div>
      </div>
    </main>
  );
}