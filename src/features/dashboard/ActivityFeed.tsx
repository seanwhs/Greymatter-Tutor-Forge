import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Card, Skeleton } from '@/components/ui'

type Item = { id: string; kind: 'learner' | 'session' | 'homework'; label: string; at: string; cohortId: string; cohort: string }
const verb = { learner: 'Learner added', session: 'Session logged', homework: 'Homework assigned' }

export function ActivityFeed() {
  const api = useApi()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['activity'],
    queryFn: () => api<Item[]>('/api/cohorts?resource=activity'),
    refetchOnMount: 'always',
  })
  return (
    <Card>
      <h2 className="mb-3 text-lg font-bold">Recent activity</h2>
      {isLoading ? <Skeleton className="h-40" /> : isError ? (
        <p className="text-sm text-slate-500">Activity could not be loaded. Reload to try again.</p>
      ) : !data?.length ? (
        <p className="text-sm text-slate-500">Add a learner, session or homework and it shows up here.</p>
      ) : (
        <ol className="space-y-4 border-l-2 border-brand-100 pl-4 dark:border-brand-900">
          {data.map((a) => (
            <li key={a.kind + a.id}>
              <Link to={`/app/classes/${a.cohortId}`} className="block text-sm hover:underline">
                <span className="font-medium">{verb[a.kind]}:</span> {a.label}
              </Link>
              <p className="text-xs text-slate-500">{a.cohort} · {formatDate(a.at)}</p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
