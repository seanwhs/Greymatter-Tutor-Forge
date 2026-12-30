import { Link } from "react-router-dom";

export function ClassesPage() {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Classes</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Manage cohorts, seats, and waitlists.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm">
          New class
        </button>
      </div>
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
        <p className="text-slate-500">No classes yet.</p>
        <p className="mt-1 text-sm text-slate-400">
          Create your first cohort to get started.
        </p>
      </div>
      {/* Example deep link once you have real data */}
      <p className="mt-4 text-xs text-slate-400">
        Class detail route:{" "}
        <Link to="/app/classes/example" className="underline">
          /app/classes/:id
        </Link>
      </p>
    </div>
  );
}
