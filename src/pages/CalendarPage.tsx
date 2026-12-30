export function CalendarPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Calendar</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Sessions across all your classes.
      </p>
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
        <p className="text-slate-500">No upcoming sessions.</p>
      </div>
    </div>
  );
}
