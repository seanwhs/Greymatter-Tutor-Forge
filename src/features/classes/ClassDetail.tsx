import { useParams, useSearchParams, Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useApi } from '@/lib/api'
import { statusHint, statusLabel, type Cohort } from '@/lib/types'
import { STATUS_COLORS, cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { useAction } from './detail/useAction'
import { RosterTab } from './detail/RosterTab'
import { SessionsTab } from './detail/SessionsTab'
import { HomeworkTab } from './detail/HomeworkTab'
import { MaterialsTab } from './detail/MaterialsTab'

const tabs = { roster: RosterTab, sessions: SessionsTab, homework: HomeworkTab, materials: MaterialsTab }

export function ClassDetail() {
  const { id = '' } = useParams<{ id: string }>()
  const api = useApi()
  const action = useAction(id)
  const [params, setParams] = useSearchParams()
  const asked = params.get('tab') ?? ''
  const tab = (Object.hasOwn(tabs, asked) ? asked : 'roster') as keyof typeof tabs
  const { data, isLoading } = useQuery({ queryKey: ['cohorts'], queryFn: () => api<Cohort[]>('/api/cohorts') })
  const cohort = data?.find((c) => c.id === id)

  if (isLoading) return <p className="text-sm text-slate-500">Loading…</p>
  if (!cohort) return <p className="text-sm">This class could not be opened. <Link to="/app/classes" className="underline">Back to classes</Link></p>

  const Tab = tabs[tab]
  const archived = cohort.status === 'archived'
  return (
    <div>
      <Link to="/app/classes" className="text-sm text-slate-500 hover:underline">← Classes</Link>
      <header className="card my-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="mr-auto text-3xl font-bold">{cohort.title}</h1>
          <span className={cn('badge', STATUS_COLORS[cohort.status])}>{statusLabel(cohort.status)}</span>
          <Button size="sm" variant="ghost" disabled={action.isPending}
            onClick={() => confirm(archived ? 'Restore this class?' : 'Archive this class?') && action.mutate({ method: 'PATCH', json: { status: archived ? 'recruiting' : 'archived' }, done: archived ? 'Class restored' : 'Class archived' })}>
            {archived ? 'Restore' : 'Archive'}
          </Button>
        </div>
        <p className="mt-1 text-sm text-slate-500">{[cohort.subject, cohort.level, cohort.scheduleNote].filter(Boolean).join(' · ')}</p>
        <p className="mt-3 text-sm font-medium">{statusHint(cohort)}</p>
        <progress className="h-2 w-full accent-brand-600" value={cohort.confirmed} max={cohort.cap} />
        <p className="text-xs text-slate-500">
          {cohort.confirmed}/{cohort.cap} seats · opens at {cohort.floor} · {cohort.waitlisted} waiting
          {cohort.meetingLink && <> · <a href={cohort.meetingLink} target="_blank" rel="noreferrer" className="underline">Meeting link</a></>}
        </p>
      </header>

      <nav className="mb-4 flex flex-wrap gap-2">
        {Object.keys(tabs).map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setParams({ tab: t }, { replace: true })}
            className={cn('btn btn-sm capitalize', t === tab ? 'btn-primary' : 'btn-secondary')}>{t}</button>
        ))}
      </nav>
      <Tab key={cohort.id} cohort={cohort} />
    </div>
  )
}
