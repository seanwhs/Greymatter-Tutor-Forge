import { type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useApi } from '@/lib/api'
import type { Cohort, HomeworkItem } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui'
import { HomeworkMatrix } from '@/features/extras'
import { useLearners } from './hooks'
import { useAction } from './useAction'

export function HomeworkTab({ cohort }: { cohort: Cohort }) {
  const api = useApi()
  const action = useAction(cohort.id)
  const learners = useLearners(cohort.id)
  const { data, isLoading, isError } = useQuery({ queryKey: ['homework', cohort.id], queryFn: () => api<HomeworkItem[]>(`/api/cohorts/${cohort.id}?resource=homework`) })

  function assign(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    action.mutate({ query: '?resource=homework', method: 'POST', json: Object.fromEntries(new FormData(form)), done: 'Homework assigned' }, { onSuccess: () => form.reset() })
  }

  return (
    <div className="space-y-3">
      {cohort.status !== 'archived' && (
        <form onSubmit={assign} className="card flex flex-wrap items-center gap-2">
          <input name="title" required maxLength={120} aria-label="Title" placeholder="New assignment" className="input sm:!w-56" />
          <input name="description" maxLength={2000} aria-label="Instructions" placeholder="Instructions" className="input sm:!w-64" />
          <input name="dueOn" type="date" aria-label="Due date" className="input sm:!w-40" />
          <Button type="submit" disabled={action.isPending}>Assign</Button>
        </form>
      )}
      {isLoading || learners.isLoading ? <p className="text-sm text-slate-500">Loading…</p> : isError ? <p className="text-sm text-red-600">Homework could not be loaded.</p> : !data?.length ? <p className="text-sm text-slate-500">No homework yet.</p> : (
        <>
          <p className="text-xs text-slate-500">Click a status to move it on: assigned, submitted, checked, returned.</p>
          <HomeworkMatrix cohortId={cohort.id} items={data} learners={(learners.data ?? []).filter((l) => l.status === 'confirmed')} />
          <ul className="card divide-y divide-slate-100 dark:divide-slate-800">
            {data.map((h) => (
              <li key={h.id} className="flex items-center gap-2 py-2 text-sm">
                <div className="mr-auto">
                  <p className="font-medium">{h.title}</p>
                  <p className="text-xs text-slate-500">{[h.dueOn && `Due ${formatDate(h.dueOn)}`, h.description].filter(Boolean).join(' · ')}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => confirm(`Delete ${h.title} and its statuses?`) && action.mutate({ query: `?homework=${h.id}`, method: 'DELETE', done: 'Homework deleted' })}>Delete</Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
