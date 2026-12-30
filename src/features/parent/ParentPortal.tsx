import { type ReactNode } from 'react'
import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/lib/api'
import { hwStatusLabel, type ParentPortalData } from '@/lib/types'
import { HW_COLORS, cn, formatDate } from '@/lib/utils'

export function ParentPortalPage() {
  const { token } = useParams<{ token: string }>()
  const { data, isLoading } = useQuery({
    queryKey: ['parent', token],
    queryFn: () => publicApi<ParentPortalData>(`/api/parent/${token}`),
    enabled: !!token,
    retry: false,
  })

  if (isLoading) return <p className="p-8 text-center text-sm">Loading…</p>
  if (!data) return <p className="p-8 text-center text-sm">This page could not be opened. Check your connection, or ask your tutor for a new link.</p>

  const { learner, cohort, sessions, homework, materials } = data
  const marked = sessions.filter((s) => s.present !== null)
  const present = marked.filter((s) => s.present).length
  const todo = homework.filter((h) => h.status === 'assigned').sort((a, b) => (a.dueOn ?? '9999').localeCompare(b.dueOn ?? '9999'))

  return (
    <main className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <header className="rounded-2xl bg-brand-800 p-5 text-white">
        <p className="text-sm text-brand-100">{cohort.title}</p>
        <h1 className="text-3xl font-bold">{learner.name}</h1>
        {learner.status === 'waitlisted' && <p className="mt-2 text-sm">On the waitlist. Your tutor will tell you when a seat opens.</p>}
        {cohort.scheduleNote && <p className="mt-2 text-sm">{cohort.scheduleNote}</p>}
        {cohort.meetingLink && learner.status === 'confirmed' && (
          <a href={cohort.meetingLink} target="_blank" rel="noreferrer" className="btn mt-3 bg-white text-brand-800">Join class</a>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Stat value={marked.length ? `${present}/${marked.length}` : '—'} label="Recent sessions attended" />
        <Stat value={String(todo.length)} label="Homework to hand in" />
      </div>

      <Section title="Homework" empty="No homework yet." count={homework.length}>
        {[...todo, ...homework.filter((h) => h.status !== 'assigned')].map((h, i) => (
          <Row key={i} title={h.title} detail={[h.dueOn && `Due ${formatDate(h.dueOn)}`, h.description].filter(Boolean).join(' · ')} note={h.note}
            tag={hwStatusLabel(h.status)} tone={HW_COLORS[h.status]} />
        ))}
      </Section>

      <Section title="Attendance" empty="No sessions recorded yet." count={sessions.length}>
        {sessions.map((s, i) => (
          <Row key={i} title={s.title} detail={formatDate(s.heldOn)} note={s.note}
            tag={s.present === null ? 'Not marked' : s.present ? 'Present' : 'Absent'}
            tone={s.present === false ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'} />
        ))}
      </Section>

      <Section title="Materials" empty="Nothing shared yet." count={materials.length}>
        {materials.map((m, i) => (
          <p key={i} className="py-2 text-sm">
            {m.url && /^https?:/i.test(m.url) ? <a href={m.url} target="_blank" rel="noreferrer" className="font-medium underline">{m.title}</a> : m.title}
          </p>
        ))}
      </Section>
    </main>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card">
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  )
}

function Section({ title, empty, count, children }: { title: string; empty: string; count: number; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">{title}</h2>
      <div className="card divide-y divide-slate-100 dark:divide-slate-800">
        {count ? children : <p className="text-sm text-slate-500">{empty}</p>}
      </div>
    </section>
  )
}

function Row({ title, detail, note, tag, tone }: { title: string; detail: string; note?: string | null; tag: string; tone: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2 text-sm">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-xs text-slate-500">{detail}</p>
        {note && <p className="mt-1 text-xs">Tutor’s note: {note}</p>}
      </div>
      <span className={cn('badge shrink-0', tone)}>{tag}</span>
    </div>
  )
}
