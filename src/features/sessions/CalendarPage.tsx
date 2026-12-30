import { useQueries, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useApi } from '@/lib/api'
import type { Cohort, HomeworkItem, Session } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { Card, PageHeader } from '@/components/ui'

export function CalendarPage() {
  const api = useApi()
  const cohorts = useQuery({ queryKey: ['cohorts'], queryFn: () => api<Cohort[]>('/api/cohorts') })
  const active = (cohorts.data ?? []).filter((c) => c.status !== 'archived')
  const sessions = useQueries({ queries: active.map((c) => ({ queryKey: ['sessions', c.id], queryFn: () => api<Session[]>(`/api/cohorts/${c.id}?resource=sessions`) })) })
  const homework = useQueries({ queries: active.map((c) => ({ queryKey: ['homework', c.id], queryFn: () => api<HomeworkItem[]>(`/api/cohorts/${c.id}?resource=homework`) })) })

  const all = [cohorts, ...sessions, ...homework]
  const events = active.flatMap((c, i) => [
    ...(sessions[i].data ?? []).map((s) => ({ key: s.id, date: s.heldOn, label: s.title, c, tab: 'sessions' })),
    ...(homework[i].data ?? []).filter((h) => h.dueOn).map((h) => ({ key: h.id, date: h.dueOn!, label: `Due: ${h.title}`, c, tab: 'homework' })),
  ]).sort((a, b) => b.date.localeCompare(a.date))
  const months = [...new Set(events.map((e) => e.date.slice(0, 7)))]

  return (
    <div>
      <PageHeader title="Calendar" description="Sessions and homework due dates, newest first" />
      {all.some((q) => q.isError) && <p className="mb-3 text-sm text-red-600">Some items could not be loaded. Reload to try again.</p>}
      {all.some((q) => q.isLoading) ? <p className="text-sm text-slate-500">Loading…</p> : !events.length && <p className="text-sm text-slate-500">Log a session or set a homework due date to see it here.</p>}
      {months.map((m) => (
        <section key={m} className="mb-6">
          <h2 className="mb-2 text-lg font-bold">{new Date(`${m}-15`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
          <Card>
            {events.filter((e) => e.date.startsWith(m)).map((e) => (
              <Link key={e.key} to={`/app/classes/${e.c.id}?tab=${e.tab}`} className="flex gap-4 border-b border-slate-100 py-2 text-sm last:border-0 hover:underline dark:border-slate-800">
                <span className="w-28 shrink-0 text-slate-500">{formatDate(e.date)}</span>
                <span className="font-medium">{e.label}</span>
                <span className="ml-auto text-slate-500">{e.c.title}</span>
              </Link>
            ))}
          </Card>
        </section>
      ))}
    </div>
  )
}
