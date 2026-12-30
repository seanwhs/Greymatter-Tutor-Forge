/**
 * Miniature, honest fragments of the real screens. Nothing here is decorative:
 * every label, button name and field is what the app actually shows, so the
 * first time a reader uses the app it already looks familiar.
 */

const chrome =
  'lp-card !p-0 overflow-hidden text-sm shadow-[0_1px_2px_rgba(2,44,34,0.06)]'
const bar =
  'flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-800'
const tag = 'rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums'

function Bar({ title, right }: { title: string; right?: string }) {
  return (
    <div className={bar}>
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500 dark:text-slate-500 dark:text-slate-400">{title}</p>
      {right && <span className="font-mono text-[10px] text-brand-700 dark:text-brand-300">{right}</span>}
    </div>
  )
}

function ClassForm() {
  const rows = [
    ['Class name', 'Sec 2 Algebra · Sat'],
    ['Opens at', '6'],
    ['Seat cap', '10'],
    ['Schedule', 'Sat 10:00'],
  ] as const
  return (
    <div className={chrome}>
      <Bar title="New class" right="Create class →" />
      <dl className="space-y-2 p-3">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3">
            <dt className="text-xs text-slate-500 dark:text-slate-500 dark:text-slate-400">{k}</dt>
            <dd className="truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-800">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-slate-200 px-3 py-2 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-500 dark:text-slate-400">
        5 more fields: subject, level, start date, meeting link, team
      </p>
    </div>
  )
}

function RosterFragment() {
  const people = [
    ['Wei Lin', 'confirmed'],
    ['Aaron T.', 'confirmed'],
    ['Priya D.', 'confirmed'],
    ['Ayesha R.', 'waitlist 1'],
    ['Zi Xin L.', 'waitlist 2'],
  ] as const
  return (
    <div className={chrome}>
      <Bar title="Roster" right="10 seats" />
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {people.map(([name, state]) => {
          const waiting = state.startsWith('waitlist')
          return (
            <li key={name} className="flex items-center gap-2 px-3 py-1.5">
              <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${waiting ? 'bg-amber-500' : 'bg-brand-500'}`} />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span className={`${tag} ${waiting ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' : 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200'}`}>{state}</span>
            </li>
          )
        })}
      </ul>
      <p className="border-t border-slate-200 px-3 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-500 dark:text-slate-400">
        Fields: name · learner contact · parent name · <span className="font-mono text-[10px]">parent WhatsApp (+65…)</span>
      </p>
    </div>
  )
}

function AttendanceFragment() {
  const rows = [['Wei Lin', true], ['Aaron T.', true], ['Priya D.', false], ['Nathan K.', true]] as const
  return (
    <div className={chrome}>
      <Bar title="Log session" right="14 Mar" />
      <p className="px-3 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300">Present <span className="font-normal text-slate-500">(untick absentees)</span></p>
      <ul className="p-3 pt-2">
        {rows.map(([name, present]) => (
          <li key={name} className="flex items-center gap-2 py-1">
            <span
              aria-hidden
              className={`grid h-4 w-4 shrink-0 place-items-center rounded border text-[10px] ${present ? 'border-brand-600 bg-brand-600 text-white dark:border-brand-500 dark:bg-brand-500' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'}`}
            >
              {present ? '✓' : ''}
            </span>
            <span className={`min-w-0 flex-1 truncate ${present ? '' : 'text-slate-500 dark:text-slate-400 line-through dark:text-slate-500'}`}>{name}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-center justify-between border-t border-slate-200 px-3 py-2 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-500 dark:text-slate-400">
        <span>3 / 4 present</span>
        <span className="text-brand-700 dark:text-brand-300">Save</span>
      </p>
    </div>
  )
}

function HomeworkFragment() {
  const cols = ['A1', 'A2', 'A3']
  const people = [
    ['Wei Lin', ['returned', 'checked', 'submitted']],
    ['Aaron T.', ['checked', 'submitted', 'assigned']],
    ['Priya D.', ['submitted', 'assigned', 'assigned']],
  ] as const
  const tone: Record<string, string> = {
    assigned: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500 dark:text-slate-400',
    submitted: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    checked: 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200',
    returned: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200',
  }
  const short: Record<string, string> = { assigned: 'asgn', submitted: 'sub', checked: 'chk', returned: 'ret' }
  return (
    <div className={chrome}>
      <Bar title="Homework" right="Assign →" />
      <div className="overflow-x-auto p-3">
        <table className="w-full border-collapse text-left font-mono text-[10px]">
          <thead>
            <tr className="text-slate-500 dark:text-slate-400">
              <th scope="col" className="pb-1 pr-2 font-normal">Learner</th>
              {cols.map((c) => <th key={c} scope="col" className="pb-1 pr-2 text-left font-normal">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {people.map(([name, states]) => (
              <tr key={name}>
                <th scope="row" className="max-w-[6.5rem] truncate py-1 pr-2 text-left font-sans text-xs font-normal text-slate-700 dark:text-slate-300">{name}</th>
                {states.map((s, i) => (
                  <td key={i} className="py-1 pr-2">
                    <span className={`inline-block rounded px-1.5 py-0.5 ${tone[s]}`}>{short[s]}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-slate-200 px-3 py-2 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-500 dark:text-slate-400">
        assigned → submitted → checked → returned
      </p>
    </div>
  )
}

function ParentLinkFragment() {
  return (
    <div className={chrome}>
      <Bar title="Priya D." right="Parent link ✓" />
      <div className="space-y-3 p-3">
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-2 py-1.5 font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:text-slate-300">
          <span aria-hidden>🔗</span>
          <span className="min-w-0 flex-1 truncate">/p/9f3a1c8e-4b70-4d22</span>
          <span className="shrink-0 text-brand-700 dark:text-brand-300">copy</span>
        </div>
        <dl className="space-y-1.5 text-xs">
          <div className="flex justify-between gap-2"><dt className="text-slate-500 dark:text-slate-500 dark:text-slate-400">Attendance</dt><dd className="font-mono">11 of 12 present</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-slate-500 dark:text-slate-500 dark:text-slate-400">Homework</dt><dd className="font-mono">2 to submit</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-slate-500 dark:text-slate-500 dark:text-slate-400">Next class</dt><dd className="font-mono">Sat 10:00</dd></div>
        </dl>
        <p className="rounded-lg bg-slate-50 p-2 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
          No password for the parent. They see this child only. <span className="font-mono text-[10px]">New link</span> retires the old one.
        </p>
      </div>
    </div>
  )
}

function WhatsAppFragment() {
  return (
    <div className={chrome}>
      <Bar title="Reminders" right="Open in WhatsApp →" />
      <div className="space-y-2 p-3">
        <div className="flex items-center gap-2 text-xs">
          <span className={`${tag} bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200`}>Class</span>
          <span className="text-slate-500 dark:text-slate-500 dark:text-slate-400">Sec 2 Algebra · Sat 10:00</span>
        </div>
        <div className="ms-auto max-w-[92%] rounded-2xl rounded-br-sm bg-[#dcf8c6] px-2.5 py-2 text-[11px] leading-relaxed text-slate-800 dark:bg-brand-950 dark:text-brand-100">
          Hi, this is a reminder from <b>Sec 2 Algebra</b> for Wei Lin.
          <br />
          Session: Quadratic equations
          <br />
          Time: Sat 10:00
          <br />
          <span className="break-all">Join: https://zoom.us/j/…</span>
          <br />
          <span className="break-all text-slate-500 dark:text-brand-300">Parent portal: …/p/9f3a1c8e</span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-500 dark:text-slate-400">
          You pick the learner and the kind — class, homework, or “class is now running” — the text is already assembled from your class record. Sending stays your press.
        </p>
      </div>
    </div>
  )
}

const SCENES = {
  form: ClassForm,
  roster: RosterFragment,
  attendance: AttendanceFragment,
  homework: HomeworkFragment,
  parent: ParentLinkFragment,
  whatsapp: WhatsAppFragment,
} as const

export function Mock({ scene }: { scene: keyof typeof SCENES | string }) {
  const C = SCENES[scene as keyof typeof SCENES] ?? ClassForm
  return (
    <div className="lp-ruled self-start rounded-2xl bg-slate-100/70 p-2 dark:bg-slate-950/40">
      <C />
    </div>
  )
}
