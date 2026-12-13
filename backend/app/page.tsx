export default function BackendStatusPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#060b18] px-4 text-center text-slate-100">
      <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <p className="font-mono text-xs uppercase tracking-wider text-blue-400">
          UPI Scam Shield • Backend API
        </p>
        <h1 className="mt-2 text-xl font-bold text-white">
          Rule-Based Analysis Service
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          This Next.js service powers <code className="text-blue-300">POST /api/analyze</code>.
          Open the React frontend to use the web interface.
        </p>
      </div>
    </main>
  );
}
