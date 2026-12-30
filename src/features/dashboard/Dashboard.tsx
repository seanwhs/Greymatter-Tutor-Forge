import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useApi } from '@/lib/api'
import type { Cohort } from '@/lib/types'
import { PageHeader } from '@/components/ui'
import { ActivityFeed } from './ActivityFeed'

export function Dashboard() {
  const api = useApi()
  const { data, isLoading, isError } = useQuery({ queryKey: ['cohorts'], queryFn: () => api<Cohort[]>('/api/cohorts') })
  const active = (data ?? []).filter((c) => c.status !== 'archived')
  const sum = (f: (c: Cohort) => number) => active.reduce((n, c) => n + f(c), 0)
  const filling = active.filter((c) => c.confirmed < c.floor).sort((a, b) => a.floor - a.confirmed - (b.floor - b.confirmed))

  const stats = [
    ['Active classes', active.length, 'active'],
    ['Confirmed seats', sum((c) => c.confirmed), 'active'],
    ['Seats still free', sum((c) => Math.max(0, c.cap - c.confirmed)), 'active'],
    ['On waitlists', sum((c) => c.waitlisted), 'full'],
  ] as const

  return (
    <div>
      <PageHeader title="Dashboard" description="What needs your attention today" actions={<Link to="/app/classes" className="btn btn-primary">All classes</Link>} />
      {isError && <p className="mb-4 text-sm text-red-600">Your classes could not be loaded. Reload to try again.</p>}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, view]) => (
          <Link key={label} to={`/app/classes?view=${view}`} className="card hover:border-brand-400">
            <p className="text-3xl font-bold tabular-nums">{data ? value : '—'}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="card">
          <h2 className="mb-2 text-lg font-bold">Closest to opening</h2>
          {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : data && !filling.length && (
            <p className="text-sm text-slate-500">{active.length ? 'Every active class has reached its minimum.' : 'Create your first class from All classes.'}</p>
          )}
          {filling.map((c) => (
            <Link key={c.id} to={`/app/classes/${c.id}`} className="block border-b border-slate-100 py-3 last:border-0 dark:border-slate-800">
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate font-medium">{c.title}</span>
                <span className="shrink-0 text-slate-500">{c.floor - c.confirmed} more to open</span>
              </div>
              <progress className="h-1.5 w-full accent-brand-600" value={c.confirmed} max={c.floor} />
            </Link>
          ))}
        </section>
        <ActivityFeed />
      </div>
    </div>
  )
}
