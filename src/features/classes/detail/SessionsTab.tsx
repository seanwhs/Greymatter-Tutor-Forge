import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import type { Cohort, Session } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { Button, Input, Label, Modal } from '@/components/ui'
import { downloadCsv } from '@/features/extras'
import { useInvalidate, useLearners } from './hooks'
import { useAction } from './useAction'

type Mark = { learnerId: string; name: string; present: boolean; note: string | null }

export function SessionsTab({ cohort }: { cohort: Cohort }) {
  const api = useApi()
  const action = useAction(cohort.id)
  const { data, isLoading, isError } = useQuery({ queryKey: ['sessions', cohort.id], queryFn: () => api<Session[]>(`/api/cohorts/${cohort.id}?resource=sessions`) })
  const [open, setOpen] = useState<Session | 'new' | null>(null)

  return (
    <div>
      <div className="mb-3 flex justify-end gap-2">
        <Button size="sm" variant="secondary" disabled={!data?.length} onClick={() => downloadCsv(`${cohort.title} attendance`, [['Date', 'Session', 'Present', 'Total'], ...(data ?? []).map((s) => [s.heldOn, s.title, s.presentCount, s.totalCount])])}>Export CSV</Button>
        <Button size="sm" disabled={cohort.status === 'archived'} onClick={() => setOpen('new')}>Log session</Button>
      </div>

      {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : isError ? <p className="text-sm text-red-600">Sessions could not be loaded.</p> : !data?.length ? <p className="text-sm text-slate-500">No sessions yet.</p> : (
        <ul className="card divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
              <div className="mr-auto">
                <p className="font-medium">{s.title}</p>
                <p className="text-xs text-slate-500">{formatDate(s.heldOn)} · {s.presentCount}/{s.totalCount} present</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setOpen(s)}>Attendance</Button>
              <Button size="sm" variant="ghost" onClick={() => confirm(`Delete ${s.title} and its attendance?`) && action.mutate({ query: `?session=${s.id}`, method: 'DELETE', done: 'Session deleted' })}>Delete</Button>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open === 'new' ? 'Log session' : 'Edit attendance'}>
        {open && <Register cohort={cohort} session={open === 'new' ? null : open} close={() => setOpen(null)} />}
      </Modal>
    </div>
  )
}

function Register({ cohort, session, close }: { cohort: Cohort; session: Session | null; close: () => void }) {
  const api = useApi()
  const invalidate = useInvalidate(cohort.id)
  const learners = useLearners(cohort.id)
  const saved = useQuery({
    queryKey: ['attendance', session?.id],
    queryFn: () => api<Mark[]>(`/api/cohorts/${cohort.id}?resource=attendance&session=${session!.id}`),
    enabled: !!session,
    gcTime: 0,
  })
  const [changed, setChanged] = useState<Record<string, boolean>>({})
  const [busy, setBusy] = useState(false)
  const marks: Mark[] = session
    ? (saved.data ?? [])
    : (learners.data ?? []).filter((l) => l.status === 'confirmed').map((l) => ({ learnerId: l.id, name: l.name, present: true, note: null }))
  const ready = session ? !!saved.data : !!learners.data

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    let id = session?.id
    try {
      id ??= (await api<{ id: string }>(`/api/cohorts/${cohort.id}?resource=session`, { method: 'POST', json: form })).id
      const records = marks.map((m) => ({ learnerId: m.learnerId, present: changed[m.learnerId] ?? m.present, note: m.note }))
      await api(`/api/cohorts/${cohort.id}?resource=attendance&target=${id}`, { method: 'PATCH', json: { records } })
      toast.success('Attendance saved')
      close()
    } catch (err) {
      // a new session may already exist: close so it is not logged twice
      toast.error(!session && id ? 'Session saved, but attendance was not. Open it to try again.' : (err as Error).message)
      if (id) close()
    } finally {
      invalidate()
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {!session && (
        <>
          <div><Label htmlFor="title">Title</Label><Input id="title" name="title" required maxLength={120} defaultValue="Session" /></div>
          <div><Label htmlFor="heldOn">Date</Label><Input id="heldOn" name="heldOn" type="date" required defaultValue={new Date().toLocaleDateString('en-CA')} /></div>
          <div><Label htmlFor="notes">Notes</Label><Input id="notes" name="notes" maxLength={2000} /></div>
        </>
      )}
      <fieldset className="max-h-52 overflow-auto">
        <legend className="text-sm font-medium">Present (untick absentees)</legend>
        {!ready && <p className="text-sm text-slate-500">Loading…</p>}
        {marks.map((m) => (
          <label key={m.learnerId} className="flex items-center gap-2 py-1 text-sm">
            <input type="checkbox" checked={changed[m.learnerId] ?? m.present} onChange={(e) => setChanged({ ...changed, [m.learnerId]: e.target.checked })} />
            {m.name}
          </label>
        ))}
      </fieldset>
      <Button type="submit" disabled={busy || !ready}>Save</Button>
    </form>
  )
}
