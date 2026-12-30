import { z } from 'zod'

export type CohortStatus = 'recruiting' | 'open' | 'full' | 'archived'
export type SeatStatus = 'confirmed' | 'waitlisted'
export type OrgRole = 'owner' | 'admin' | 'tutor'
export type HwStatus = 'assigned' | 'submitted' | 'checked' | 'returned'

export type Cohort = {
  id: string
  title: string
  subject: string | null
  level: string | null
  description: string | null
  meetingLink: string | null
  scheduleNote: string | null
  status: CohortStatus
  floor: number
  cap: number
  startsOn: string | null
  orgId: string | null
  orgName: string | null
  color: string | null
  confirmed: number
  waitlisted: number
  sessionCount: number
  homeworkCount: number
  createdAt: string
}

export type Learner = {
  id: string
  name: string
  contact: string | null
  parentName: string | null
  parentContact: string | null
  notes: string | null
  status: SeatStatus
  parentLinkToken: string | null
  createdAt: string
}

export type Session = {
  id: string
  title: string
  heldOn: string
  notes: string | null
  presentCount?: number
  totalCount?: number
  createdAt: string
}

export type HomeworkItem = {
  id: string
  title: string
  description: string | null
  dueOn: string | null
  sessionId: string | null
  completions?: { learnerId: string; status: HwStatus; note: string | null }[]
  createdAt: string
}

export type Material = {
  id: string
  title: string
  url: string | null
  kind: string | null
  createdAt: string
}

export type Org = {
  id: string
  name: string
  slug: string
  inviteCode: string
  role: OrgRole
  memberCount: number
  createdAt: string
}

export type OrgMember = {
  id: string
  userId: string
  role: OrgRole
  displayName: string | null
  createdAt: string
}

export type ParentPortalData = {
  learner: { name: string; status: 'confirmed' | 'waitlisted' }
  cohort: {
    title: string
    subject: string | null
    level: string | null
    scheduleNote: string | null
    meetingLink: string | null
    status: CohortStatus
  }
  sessions: { title: string; heldOn: string; present: boolean | null; note: string | null }[]
  homework: {
    title: string
    description: string | null
    dueOn: string | null
    status: HwStatus
    note: string | null
  }[]
  materials: { title: string; url: string | null }[]
}

/* ── Zod inputs ──────────────────────────────────────────────── */

export const cohortInput = z.object({
  title: z.string().min(1).max(120),
  subject: z.string().max(80).optional().nullable(),
  level: z.string().max(40).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  meetingLink: z.string().url().optional().nullable().or(z.literal('')),
  scheduleNote: z.string().max(200).optional().nullable(),
  floor: z.number().int().min(1).max(50).optional(),
  cap: z.number().int().min(1).max(50).optional(),
  startsOn: z.string().optional().nullable(),
  status: z.enum(['recruiting', 'open', 'full', 'archived']).optional(),
  orgId: z.string().uuid().optional().nullable(),
  color: z.string().max(20).optional().nullable(),
})

export const learnerInput = z.object({
  name: z.string().min(1).max(100),
  contact: z.string().max(100).optional().nullable(),
  parentName: z.string().max(100).optional().nullable(),
  parentContact: z.string().max(40).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
  status: z.enum(['confirmed', 'waitlisted']).optional(),
})

export const sessionInput = z.object({
  title: z.string().min(1).max(120),
  heldOn: z.string().min(1),
  notes: z.string().max(2000).optional().nullable(),
})

export const attendanceInput = z.object({
  records: z.array(
    z.object({
      learnerId: z.string().uuid(),
      present: z.boolean(),
      note: z.string().max(300).optional().nullable(),
    }),
  ),
})

export const homeworkInput = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional().nullable(),
  dueOn: z.string().optional().nullable(),
  sessionId: z.string().uuid().optional().nullable(),
})

export const homeworkStatusInput = z.object({
  learnerId: z.string().uuid(),
  status: z.enum(['assigned', 'submitted', 'checked', 'returned']),
  note: z.string().max(500).optional().nullable(),
})

export const materialInput = z.object({
  title: z.string().min(1).max(120),
  url: z.string().url().optional().nullable().or(z.literal('')),
  kind: z.string().max(40).optional().nullable(),
})

export const parentLinkInput = z.object({
  learnerId: z.string().uuid(),
  label: z.string().max(80).optional().nullable(),
})

export const orgInput = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(2).max(40).optional(),
})

export const joinOrgInput = z.object({
  inviteCode: z.string().min(4).max(16),
})

export const webhookInput = z.object({
  url: z.string().url().startsWith('https://'),
  events: z.string().max(200).optional(),
  secret: z.string().max(100).optional().nullable(),
  active: z.boolean().optional(),
})

/* ── Helpers ─────────────────────────────────────────────────── */

export function statusLabel(s: CohortStatus) {
  return { recruiting: 'Recruiting', open: 'Open', full: 'Full', archived: 'Archived' }[s]
}

export function statusHint(c: Pick<Cohort, 'status' | 'confirmed' | 'floor' | 'cap' | 'waitlisted'>) {
  if (c.status === 'archived') return 'Archived — read only'
  if (c.confirmed < c.floor) return `${c.floor - c.confirmed} more to open`
  if (c.confirmed >= c.cap) return c.waitlisted ? `Full · ${c.waitlisted} waitlisted` : 'Full'
  return 'Open for more learners'
}

export function hwStatusLabel(s: HwStatus) {
  return { assigned: 'Assigned', submitted: 'Submitted', checked: 'Checked', returned: 'Returned' }[s]
}

/** Build a wa.me deep link. Phone should include country code without + or spaces. */
export function whatsappLink(phone: string, text: string) {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

export function reminderTemplates(ctx: {
  learnerName: string
  classTitle: string
  scheduleNote?: string | null
  meetingLink?: string | null
  sessionTitle?: string
  sessionDate?: string
  homeworkTitle?: string
  dueOn?: string | null
  parentPortalUrl?: string
}) {
  const base = `Hi, this is a reminder from ${ctx.classTitle}`
  return {
    session: `${base} for ${ctx.learnerName}.\n\nSession: ${ctx.sessionTitle || 'Upcoming class'}${ctx.sessionDate ? ` on ${ctx.sessionDate}` : ''}${ctx.scheduleNote ? `\nTime: ${ctx.scheduleNote}` : ''}${ctx.meetingLink ? `\nJoin: ${ctx.meetingLink}` : ''}${ctx.parentPortalUrl ? `\n\nParent portal: ${ctx.parentPortalUrl}` : ''}`,
    homework: `${base} for ${ctx.learnerName}.\n\nHomework: ${ctx.homeworkTitle || 'Assignment'}${ctx.dueOn ? `\nDue: ${ctx.dueOn}` : ''}${ctx.parentPortalUrl ? `\n\nView progress: ${ctx.parentPortalUrl}` : ''}`,
    classOpened: `Good news — ${ctx.classTitle} is now open and running.${ctx.scheduleNote ? `\nSchedule: ${ctx.scheduleNote}` : ''}${ctx.meetingLink ? `\nJoin: ${ctx.meetingLink}` : ''}`,
  }
}

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}
