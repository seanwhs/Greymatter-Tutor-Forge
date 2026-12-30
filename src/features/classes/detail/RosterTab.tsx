import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import { reminderTemplates, whatsappLink, type Cohort, type Learner } from '@/lib/types'
import { Button, Input, Label, Modal } from '@/components/ui'
import { downloadCsv } from '@/features/extras'
import { useInvalidate, useLearners } from './hooks'
import { useAction } from './useAction'

const fields = [['name', 'Name'], ['contact', 'Learner contact'], ['parentName', 'Parent name'], ['parentContact', 'Parent WhatsApp (with country code)']] as const

export function RosterTab({ cohort }: { cohort: Cohort }) {
  const api = useApi()
  const action = useAction(cohort.id)
  const invalidate = useInvalidate(cohort.id)
  const { data, isLoading, isError } = useLearners(cohort.id)
  const [editing, setEditing] = useState<Learner | 'new' | null>(null)
  const current = editing === 'new' ? null : editing

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const json = Object.fromEntries(new FormData(e.currentTarget))
    action.mutate(
      current
        ? { query: `?resource=learner&target=${current.id}`, method: 'PATCH', json, done: 'Learner updated' }
        : { method: 'POST', json, done: 'Learner added' },
      { onSuccess: () => setEditing(null) },
    )
  }

  async function parentLink(l: Learner, fresh: boolean) {
    try {
      let token = fresh ? null : l.parentLinkToken
      if (!token) {
        const made = await api<{ token: string }>(`/api/cohorts/${cohort.id}?resource=parent-link&learner=${l.id}`, { method: 'POST', json: { learnerId: l.id } })
        token = made.token
        invalidate()
      }
      const url = `${location.origin}/p/${token}`
      await navigator.clipboard.writeText(url).then(() => toast.success('Parent link copied'), () => prompt('Copy the parent link', url))
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <div>
      <div className="mb-3 flex justify-end gap-2">
        <Button size="sm" variant="secondary" disabled={!data?.length} onClick={() => downloadCsv(`${cohort.title} roster`, [['Name', 'Status', 'Contact', 'Parent', 'Parent contact'], ...(data ?? []).map((l) => [l.name, l.status, l.contact, l.parentName, l.parentContact])])}>Export CSV</Button>
        <Button size="sm" disabled={cohort.status === 'archived'} onClick={() => setEditing('new')}>Add learner</Button>
      </div>

      {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : isError ? <p className="text-sm text-red-600">The roster could not be loaded.</p> : !data?.length ? <p className="text-sm text-slate-500">No learners yet.</p> : (
        <ul className="card divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((l) => {
            const wa = l.parentContact && whatsappLink(l.parentContact, reminderTemplates({ learnerName: l.name, classTitle: cohort.title, scheduleNote: cohort.scheduleNote, meetingLink: cohort.meetingLink, parentPortalUrl: l.parentLinkToken ? `${location.origin}/p/${l.parentLinkToken}` : undefined }).session)
            return (
              <li key={l.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                <div className="mr-auto">
                  <p className="font-medium">{l.name} {l.status === 'waitlisted' && <span className="badge bg-amber-100 text-amber-800">Waitlist</span>}</p>
                  <p className="text-xs text-slate-500">{[l.parentName, l.parentContact].filter(Boolean).join(' · ') || 'No parent details'}</p>
                </div>
                {l.status === 'waitlisted' && cohort.confirmed < cohort.cap && cohort.status !== 'archived' && (
                  <Button size="sm" onClick={() => action.mutate({ query: `?resource=promote&target=${l.id}`, method: 'PATCH', done: `${l.name} now has a seat` })}>Give seat</Button>
                )}
                {wa && <a className="btn btn-sm btn-ghost" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}
                <Button size="sm" variant="ghost" onClick={() => parentLink(l, false)}>{l.parentLinkToken ? 'Copy link' : 'Parent link'}</Button>
                {l.parentLinkToken && <Button size="sm" variant="ghost" onClick={() => confirm('The old link will stop working. Continue?') && parentLink(l, true)}>New link</Button>}
                <Button size="sm" variant="ghost" onClick={() => setEditing(l)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => confirm(`Remove ${l.name}? Their attendance and homework records will be deleted.`) && action.mutate({ query: `?learner=${l.id}`, method: 'DELETE', done: 'Learner removed' })}>Remove</Button>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={current ? 'Edit learner' : 'Add learner'}>
        <form key={current?.id ?? 'new'} onSubmit={submit} className="space-y-3">
          {fields.map(([name, label]) => (
            <div key={name}>
              <Label htmlFor={name}>{label}</Label>
              <Input id={name} name={name} required={name === 'name'} maxLength={name === 'parentContact' ? 30 : 100} defaultValue={current?.[name] ?? ''} />
            </div>
          ))}
          <Button type="submit" disabled={action.isPending}>Save</Button>
        </form>
      </Modal>
    </div>
  )
}
