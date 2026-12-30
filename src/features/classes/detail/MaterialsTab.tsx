import { type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useApi } from '@/lib/api'
import type { Cohort, Material } from '@/lib/types'
import { Button } from '@/components/ui'
import { useAction } from './useAction'

export function MaterialsTab({ cohort }: { cohort: Cohort }) {
  const api = useApi()
  const action = useAction(cohort.id)
  const { data, isLoading } = useQuery({ queryKey: ['materials', cohort.id], queryFn: () => api<Material[]>(`/api/cohorts/${cohort.id}?resource=materials`) })

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    action.mutate({ query: '?resource=material', method: 'POST', json: Object.fromEntries(new FormData(form)), done: 'Material added' }, { onSuccess: () => form.reset() })
  }

  return (
    <div className="space-y-3">
      <form onSubmit={add} className="card flex flex-wrap gap-2">
        <input name="title" required maxLength={120} aria-label="Title" placeholder="Title" className="input sm:!w-56" />
        <input name="url" type="url" pattern="https?://.*" aria-label="Link" placeholder="https://…" className="input sm:!w-72" />
        <Button type="submit" disabled={action.isPending}>Add material</Button>
      </form>
      {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : !data?.length ? <p className="text-sm text-slate-500">No materials yet.</p> : (
        <ul className="card divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((m) => (
            <li key={m.id} className="flex items-center gap-2 py-2 text-sm">
              <span className="mr-auto">{m.url && /^https?:/i.test(m.url) ? <a href={m.url} target="_blank" rel="noreferrer" className="underline">{m.title}</a> : m.title}</span>
              <Button size="sm" variant="ghost" onClick={() => confirm(`Remove ${m.title}?`) && action.mutate({ query: `?material=${m.id}`, method: 'DELETE', done: 'Material removed' })}>Remove</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
