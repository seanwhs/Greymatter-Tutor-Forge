import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import { reminderTemplates, whatsappLink, type Cohort, type Learner } from '@/lib/types'
import { Button, Card, PageHeader } from '@/components/ui'

export function RemindersPage() {
  return (
    <div>
      <PageHeader title="Reminders" description="WhatsApp messages and automation" />
      <Composer />
      <Webhooks />
    </div>
  )
}

function Webhooks() {
  const api = useApi()
  const qc = useQueryClient()
  const { data, isLoading, isError } = useQuery({ queryKey: ['webhooks'], queryFn: () => api<{ id: string; url: string }[]>('/api/webhooks') })
  const action = useMutation({
    mutationFn: ({ path, method, json }: { path: string; method: string; json?: unknown }) => api(path, { method, json }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['webhooks'] }),
    onError: (e: Error) => toast.error(e.message),
  })

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    action.mutate({ path: '/api/webhooks', method: 'POST', json: Object.fromEntries(new FormData(form)) }, { onSuccess: () => form.reset() })
  }

  return (
    <Card>
      <h2 className="text-lg font-bold">Webhooks</h2>
      <p className="mb-3 text-sm text-slate-500">Send an event to n8n, Make or Zapier when a class opens or homework is assigned.</p>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <input name="url" type="url" pattern="https://.*" required aria-label="Webhook URL" placeholder="https://…" className="input sm:!w-96" />
        <Button type="submit" disabled={action.isPending}>Add</Button>
      </form>
      {isLoading ? <p className="mt-3 text-sm text-slate-500">Loading…</p> : isError ? <p className="mt-3 text-sm text-red-600">Webhooks could not be loaded.</p> : (
        <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
          {data?.map((w) => (
            <li key={w.id} className="flex items-center gap-2 py-2 text-sm">
              <span className="mr-auto min-w-0 truncate font-mono">{w.url}</span>
              <Button size="sm" variant="ghost" onClick={() => confirm('Remove this webhook?') && action.mutate({ path: `/api/webhooks?id=${w.id}`, method: 'DELETE' })}>Remove</Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function Composer() {
  const api = useApi()
  const [picked, setPicked] = useState('')
  const [kind, setKind] = useState<'session' | 'homework' | 'classOpened'>('session')
  const cohorts = useQuery({ queryKey: ['cohorts'], queryFn: () => api<Cohort[]>('/api/cohorts') })
  const active = (cohorts.data ?? []).filter((c) => c.status !== 'archived')
  const cohort = active.find((c) => c.id === picked) ?? active[0]
  const learners = useQuery({
    queryKey: ['learners', cohort?.id],
    queryFn: () => api<Learner[]>(`/api/cohorts/${cohort!.id}?resource=learners`),
    enabled: !!cohort,
  })
  const confirmed = (learners.data ?? []).filter((l) => l.status === 'confirmed')

  return (
    <Card className="mb-6">
      <h2 className="mb-3 text-lg font-bold">Send WhatsApp reminders</h2>
      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <select aria-label="Class" className="input" value={cohort?.id ?? ''} onChange={(e) => setPicked(e.target.value)}>
          {active.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <select aria-label="Message type" className="input" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          <option value="session">Next session</option>
          <option value="homework">Homework</option>
          <option value="classOpened">Class is open</option>
        </select>
      </div>
      {cohorts.isLoading || learners.isLoading ? <p className="text-sm text-slate-500">Loading…</p> : !confirmed.length && <p className="text-sm text-slate-500">No confirmed learners to message.</p>}
      {cohort && confirmed.map((l) => {
        const text = reminderTemplates({
          learnerName: l.name,
          classTitle: cohort.title,
          scheduleNote: cohort.scheduleNote,
          meetingLink: cohort.meetingLink,
          parentPortalUrl: l.parentLinkToken ? `${window.location.origin}/p/${l.parentLinkToken}` : undefined,
        })[kind]
        const href = l.parentContact ? whatsappLink(l.parentContact, text) : null
        return (
          <div key={l.id} className="flex items-center justify-between gap-3 py-1.5 text-sm">
            <span>{l.name}</span>
            {href ? (
              <a className="btn btn-secondary btn-sm" href={href} target="_blank" rel="noreferrer"
                onClick={() => { api(`/api/cohorts/${cohort.id}?resource=reminder&kind=${kind}&learner=${l.id}`, { method: 'PATCH' }).catch(() => toast.error('The reminder could not be logged')) }}>
                Open in WhatsApp
              </a>
            ) : <span className="text-slate-500">No parent phone</span>}
          </div>
        )
      })}
    </Card>
  )
}
