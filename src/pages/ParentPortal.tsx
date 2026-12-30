import { useParams } from "react-router-dom";

export function ParentPortalPage() {
  const { token } = useParams();
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Parent portal</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Token: <code className="text-sm">{token}</code>
      </p>
      <p className="mt-6 text-sm text-slate-500">
        This page is public. Wire it to <code>/api/parent/:token</code> for
        attendance and homework visibility.
      </p>
    </div>
  );
}
