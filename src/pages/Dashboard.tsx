export function Dashboard() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Overview of your cohorts, upcoming sessions, and open seats.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-500">Active cohorts</p>
          <p className="mt-1 text-3xl font-bold">—</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Learners this week</p>
          <p className="mt-1 text-3xl font-bold">—</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Homework due</p>
          <p className="mt-1 text-3xl font-bold">—</p>
        </div>
      </div>
    </div>
  );
}
