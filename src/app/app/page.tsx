import Link from "next/link";

export default function AppDashboard() {
  return (
    <div className="p-6 lg:p-10">
      <h1 className="font-serif text-3xl text-ink mb-2">Dashboard</h1>
      <p className="text-ink-light mb-8">Selamat datang! Pilih modul untuk mulai.</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Link
          href="/app/budget"
          className="flex flex-col items-center gap-2 p-6 rounded-xl border border-border bg-card hover:border-blush transition-colors"
        >
          <span className="text-3xl">💰</span>
          <span className="text-sm font-medium text-ink">Budget Planner</span>
        </Link>
      </div>
    </div>
  );
}
