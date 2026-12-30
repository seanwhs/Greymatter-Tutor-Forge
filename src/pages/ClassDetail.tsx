import { useParams } from "react-router-dom";

export function ClassDetail() {
  const { id } = useParams();
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Class detail</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Cohort ID: <code className="text-sm">{id}</code>
      </p>
      <p className="mt-4 text-sm text-slate-500">
        Wire this page to <code>/api/cohorts/:id</code> for learners, sessions,
        homework and materials.
      </p>
    </div>
  );
}
