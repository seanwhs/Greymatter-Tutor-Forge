import { useState, type FormEvent } from 'react'
import { useAuth } from '@clerk/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import type { Org } from '@/lib/types'
import { Button, PageHeader } from '@/components/ui'

type Member = { id: string; userId: string; role: 'owner' | 'admin' | 'tutor'; displayName: string | null }
type Call = { path: string; method: string; json?: unknown; done: string }

function useOrgAction() {
  const api = useApi()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ path, method, json }: Call) => api(path, { method, json }),
    onSuccess: (_, v) => {
      for (const key of ['orgs', 'members', 'cohorts']) qc.invalidateQueries({ queryKey: [key] })
      toast.success(v.done)
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function OrgsPage() {
  const api = useApi()
  const action = useOrgAction()
  const { data, isLoading, isError } = useQuery({ queryKey: ['orgs'], queryFn: () => api<Org[]>('/api/orgs') })

  const submit = (field: string, path: string, done: string) => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const value = String(new FormData(form).get(field)).trim()
    if (value) action.mutate({ path, method: 'POST', json: { [field]: value }, done }, { onSuccess: () => form.reset() })
  }

  return (
    <div>
      <PageHeader title="Teams" description="Share classes with co-tutors" />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <form onSubmit={submit('name', '/api/orgs', 'Team created')} className="card flex gap-2">
          <input name="name" required maxLength={100} aria-label="New team name" placeholder="New team name" className="input" />
          <Button type="submit" disabled={action.isPending}>Create</Button>
        </form>
        <form onSubmit={submit('inviteCode', '/api/orgs?action=join', 'Joined team')} className="card flex gap-2">
          <input name="inviteCode" required minLength={4} maxLength={16} aria-label="Invite code" placeholder="Invite code" className="input uppercase" />
          <Button type="submit" variant="secondary" disabled={action.isPending}>Join</Button>
        </form>
      </div>

      {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : isError ? (
        <p className="text-sm text-red-600">Teams could not be loaded. Reload to try again.</p>
      ) : !data?.length ? <p className="text-sm text-slate-500">Create a team or join one with a code.</p> : (
        <div className="space-y-3">{data.map((o) => <Team key={o.id} org={o} />)}</div>
      )}
    </div>
  )
}

function Team({ org }: { org: Org }) {
  const api = useApi()
  const { userId } = useAuth()
  const action = useOrgAction()
  const [open, setOpen] = useState(false)
  const base = `/api/orgs/${org.id}`
  const manages = org.role === 'owner' || org.role === 'admin'
  const members = useQuery({ queryKey: ['members', org.id], queryFn: () => api<Member[]>(`${base}?resource=members`), enabled: open })

  return (
    <section className="card">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h2 className="text-lg font-bold">{org.name}</h2>
          <p className="text-sm text-slate-500">Your role: {org.role} · {org.memberCount} in team</p>
        </div>
        <Button size="sm" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide members' : 'Members'}</Button>
      </div>

      {manages && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          Invite code <code className="font-mono font-bold tracking-widest">{org.inviteCode}</code>
          <Button size="sm" variant="ghost" onClick={() => navigator.clipboard.writeText(org.inviteCode).then(() => toast.success('Code copied'), () => toast.error('Could not copy'))}>Copy</Button>
          <Button size="sm" variant="ghost" onClick={() => confirm('The old code will stop working. Continue?') && action.mutate({ path: `${base}?resource=rotate-invite`, method: 'PATCH', done: 'New code created' })}>New code</Button>
        </div>
      )}

      {open && (
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {members.isLoading && <li className="text-sm">Loading…</li>}
          {members.isError && <li className="text-sm text-red-600">Members could not be loaded.</li>}
          {members.data?.map((m) => (
            <li key={m.id} className="flex items-center gap-2 py-2 text-sm">
              <span className="mr-auto min-w-0 truncate">{m.userId === userId ? 'You' : m.displayName || `Tutor …${m.userId.slice(-6)}`}</span>
              {org.role === 'owner' && m.role !== 'owner' ? (
                <select aria-label="Role" className="input !w-28" value={m.role}
                  onChange={(e) => action.mutate({ path: `${base}?resource=member&target=${m.id}`, method: 'PATCH', json: { role: e.target.value }, done: 'Role updated' })}>
                  <option value="tutor">Tutor</option>
                  <option value="admin">Admin</option>
                </select>
              ) : <span className="text-slate-500">{m.role}</span>}
              {manages && m.role !== 'owner' && m.userId !== userId && (
                <Button size="sm" variant="ghost" onClick={() => confirm('Remove this member?') && action.mutate({ path: `${base}?member=${m.id}`, method: 'DELETE', done: 'Member removed' })}>Remove</Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {org.role !== 'owner' && (
        <Button size="sm" variant="ghost" onClick={() => confirm(`Leave ${org.name}?`) && action.mutate({ path: `${base}?leave=1`, method: 'DELETE', done: 'You left the team' })}>Leave team</Button>
      )}
    </section>
  )
}
