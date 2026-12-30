import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import { cohortInput, statusHint, statusLabel, type Cohort } from '@/lib/types'
import { STATUS_COLORS, cn } from '@/lib/utils'
import { Button, Input, Label, Modal, PageHeader } from '@/components/ui'

const views = ['active', 'recruiting', 'open', 'full', 'archived'] as const

export function ClassesPage() {
  const api = useApi()
  const qc = useQueryClient()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') ?? 'active'
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const { data, isLoading, isError } = useQuery({ queryKey: ['cohorts'], queryFn: () => api<Cohort[]>('/api/cohorts') })
  const orgs = useQuery({ queryKey: ['orgs'], queryFn: () => api<{ id: string; name: string }[]>('/api/orgs'), enabled: creating })

  const create = useMutation({
    mutationFn: (json: unknown) => api('/api/cohorts', { method: 'POST', json }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cohorts'] })
      setCreating(false)
      toast.success('Class created')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const parsed = cohortInput.safeParse({ ...f, floor: Number(f.floor), cap: Number(f.cap), orgId: f.orgId || null })
    if (!parsed.success) return void toast.error(`Check the ${String(parsed.error.issues[0].path[0])} field`)
    if (Number(f.floor) > Number(f.cap)) return void toast.error('Floor cannot exceed cap')
    create.mutate(parsed.data)
  }

  const shown = (data ?? []).filter((c) =>
    (view === 'active' ? c.status !== 'archived' : c.status === view) &&
    `${c.title} ${c.subject ?? ''} ${c.level ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()))

  const field = (name: string, label: string, props: Record<string, unknown> = {}) => (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...props} />
    </div>
  )

  return (
    <div>
      <PageHeader title="Classes" description="Seats, waitlists and schedules" actions={<Button onClick={() => setCreating(true)}>New class</Button>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {views.map((v) => (
          <button key={v} onClick={() => setParams({ view: v }, { replace: true })} aria-pressed={view === v}
            className={cn('btn btn-sm capitalize', view === v ? 'btn-primary' : 'btn-secondary')}>
            {v}
          </button>
        ))}
        <input aria-label="Search classes" className="input sm:ml-auto sm:!w-56" placeholder="Search classes…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : isError ? (
        <p className="text-sm text-red-600">Classes could not be loaded. Reload to try again.</p>
      ) : !shown.length ? <p className="text-sm text-slate-500">No classes match this view.</p> : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-800">
          {shown.map((c) => (
            <Link key={c.id} to={`/app/classes/${c.id}`} className="grid gap-2 py-3 sm:grid-cols-[1fr_12rem_6rem] sm:items-center">
              <div className="min-w-0">
                <h2 className="truncate font-bold">{c.title}</h2>
                <p className="truncate text-sm text-slate-500">
                  {[c.subject, c.level, c.scheduleNote, c.orgName].filter(Boolean).join(' · ') || statusHint(c)}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs text-slate-500">
                  {c.confirmed}/{c.cap} seats · opens at {c.floor}{c.waitlisted > 0 && ` · ${c.waitlisted} waiting`}
                </p>
                <progress className="h-1.5 w-full accent-brand-600" value={c.confirmed} max={c.cap} />
              </div>
              <span className={cn('badge justify-self-start sm:justify-self-end', STATUS_COLORS[c.status])}>{statusLabel(c.status)}</span>
            </Link>
          ))}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New class">
        <form onSubmit={submit} className="space-y-3">
          {field('title', 'Class name', { required: true, maxLength: 120 })}
          <div className="grid grid-cols-2 gap-3">
            {field('subject', 'Subject')}
            {field('level', 'Level')}
            {field('floor', 'Opens at', { type: 'number', min: 1, max: 50, defaultValue: 5 })}
            {field('cap', 'Seat cap', { type: 'number', min: 1, max: 50, defaultValue: 10 })}
            {field('startsOn', 'Start date', { type: 'date' })}
            {field('scheduleNote', 'Schedule', { placeholder: 'Sat 10:00' })}
          </div>
          {field('meetingLink', 'Meeting link', { type: 'url' })}
          {!!orgs.data?.length && (
            <div>
              <Label htmlFor="orgId">Team</Label>
              <select id="orgId" name="orgId" className="input">
                <option value="">Just me</option>
                {orgs.data.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCreating(false)}>Cancel</Button>
            <Button type="submit" disabled={create.isPending}>Create class</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
