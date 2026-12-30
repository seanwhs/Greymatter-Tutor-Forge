import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import type { Cohort, HomeworkItem, HwStatus, Learner } from '@/lib/types'
import { hwStatusLabel } from '@/lib/types'
import { HW_COLORS, cn } from '@/lib/utils'

export function downloadCsv(name: string, rows: unknown[][]) {
  const cell = (v: unknown) => {
    let s = String(v ?? '')
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}` // block spreadsheet formulas
    return `"${s.replace(/"/g, '""')}"`
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }))
  a.download = `${name}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

type Detail = { id: string; completions: { learnerId: string; status: HwStatus; note: string | null }[] }
const order: HwStatus[] = ['assigned', 'submitted', 'checked', 'returned']

export function HomeworkMatrix({ cohortId, items, learners }: { cohortId: string; items: HomeworkItem[]; learners: Learner[] }) {
  const api = useApi()
  const qc = useQueryClient()
  const [busy, setBusy] = useState('')
  const details = useQueries({
    queries: items.map((h) => ({
      queryKey: ['hw', h.id],
      queryFn: () => api<Detail>(`/api/cohorts/${cohortId}?resource=homework-detail&hw=${h.id}`),
    })),
  })

  async function cycle(hw: string, c: Detail['completions'][number]) {
    setBusy(hw + c.learnerId)
    try {
      const status = order[(order.indexOf(c.status) + 1) % order.length]
      await api(`/api/cohorts/${cohortId}?resource=homework-status&target=${hw}`, {
        method: 'PATCH',
        json: { learnerId: c.learnerId, status, note: c.note },
      })
      await qc.invalidateQueries({ queryKey: ['hw', hw] })
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="p-2 text-left">Learner</th>
            {items.map((h) => <th key={h.id} className="min-w-28 p-2">{h.title}</th>)}
          </tr>
        </thead>
        <tbody>
          {learners.map((l) => (
            <tr key={l.id} className="border-t border-slate-100 dark:border-slate-800">
              <td className="whitespace-nowrap p-2 font-medium">{l.name}</td>
              {items.map((h, i) => {
                const c = details[i].data?.completions.find((x) => x.learnerId === l.id)
                return (
                  <td key={h.id} className="p-1 text-center">
                    {c ? (
                      <button disabled={busy !== ''} onClick={() => cycle(h.id, c)} title="Click for next status"
                        className={cn('rounded-full px-3 py-1 text-xs', HW_COLORS[c.status])}>
                        {hwStatusLabel(c.status)}
                      </button>
                    ) : '—'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CommandPalette() {
  const api = useApi()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const { data } = useQuery({ queryKey: ['cohorts'], queryFn: () => api<Cohort[]>('/api/cohorts'), enabled: open })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setQ('')
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!open) return null
  const all = [
    ['Dashboard', '/app'], ['Classes', '/app/classes'], ['Calendar', '/app/calendar'],
    ['Teams', '/app/orgs'], ['Reminders', '/app/reminders'],
    ...(data ?? []).map((c) => [c.title, `/app/classes/${c.id}`]),
  ]
  const hits = all.filter(([label]) => label.toLowerCase().includes(q.toLowerCase()))
  const go = (to: string) => { setOpen(false); navigate(to) }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 p-4 pt-24" onClick={() => setOpen(false)}>
      <div className="card mx-auto max-w-md" onClick={(e) => e.stopPropagation()}>
        <input autoFocus className="input" placeholder="Jump to page or class…" value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && hits[0] && go(hits[0][1])} />
        <div className="mt-2 max-h-72 overflow-auto">
          {hits.map(([label, to]) => (
            <button key={to} onClick={() => go(to)} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 focus:bg-slate-100 dark:hover:bg-slate-800 dark:focus:bg-slate-800">
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
