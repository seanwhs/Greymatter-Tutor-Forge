import { count, desc, eq, inArray, or, sql } from 'drizzle-orm'
import { db } from '../_lib/db.js'
import { ApiError, body, route } from '../_lib/http.js'
import { userOrgIds } from '../_lib/access.js'
import { cohorts, homework, learners, organizations, sessions } from '../../db/schema.js'
import { cohortInput } from '../../src/lib/types.js'

export const GET = route(async (req, userId) => {
  const orgIds = await userOrgIds(userId)

  const condition =
    orgIds.length > 0
      ? or(eq(cohorts.userId, userId), inArray(cohorts.orgId, orgIds))
      : eq(cohorts.userId, userId)

  if (new URL(req.url).searchParams.get('resource') === 'activity') {
    const feed = async (kind: 'learner' | 'session' | 'homework', t: typeof learners | typeof sessions | typeof homework) => {
      const label = 'name' in t ? t.name : t.title
      const found = await db
        .select({ id: t.id, label: sql<string>`${label}`, at: t.createdAt, cohortId: cohorts.id, cohort: cohorts.title })
        .from(t)
        .innerJoin(cohorts, eq(cohorts.id, t.cohortId))
        .where(condition)
        .orderBy(desc(t.createdAt))
        .limit(10)
      return found.map((r) => ({ ...r, kind, at: r.at.toISOString() }))
    }
    const all = await Promise.all([feed('learner', learners), feed('session', sessions), feed('homework', homework)])
    return all.flat().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10)
  }

  const rows = await db
    .select({
      id: cohorts.id,
      title: cohorts.title,
      subject: cohorts.subject,
      level: cohorts.level,
      description: cohorts.description,
      meetingLink: cohorts.meetingLink,
      scheduleNote: cohorts.scheduleNote,
      status: cohorts.status,
      floor: cohorts.floor,
      cap: cohorts.cap,
      startsOn: cohorts.startsOn,
      orgId: cohorts.orgId,
      color: cohorts.color,
      createdAt: cohorts.createdAt,
      confirmed: sql<number>`count(*) filter (where ${learners.status} = 'confirmed')`.mapWith(Number),
      waitlisted: sql<number>`count(*) filter (where ${learners.status} = 'waitlisted')`.mapWith(Number),
    })
    .from(cohorts)
    .leftJoin(learners, eq(learners.cohortId, cohorts.id))
    .where(condition)
    .groupBy(cohorts.id)
    .orderBy(sql`${cohorts.updatedAt} desc`)

  const cohortIds = rows.map((r) => r.id)
  const sessionCounts = cohortIds.length
    ? await db
        .select({ cohortId: sessions.cohortId, n: count() })
        .from(sessions)
        .where(inArray(sessions.cohortId, cohortIds))
        .groupBy(sessions.cohortId)
    : []

  const hwCounts = cohortIds.length
    ? await db
        .select({ cohortId: homework.cohortId, n: count() })
        .from(homework)
        .where(inArray(homework.cohortId, cohortIds))
        .groupBy(homework.cohortId)
    : []

  const sc = Object.fromEntries(sessionCounts.map((r) => [r.cohortId, r.n]))
  const hc = Object.fromEntries(hwCounts.map((r) => [r.cohortId, r.n]))

  const orgNames: Record<string, string> = {}
  if (orgIds.length) {
    const orgs = await db.select({ id: organizations.id, name: organizations.name }).from(organizations).where(inArray(organizations.id, orgIds))
    for (const o of orgs) orgNames[o.id] = o.name
  }

  return rows.map((r) => ({
    ...r,
    sessionCount: sc[r.id] ?? 0,
    homeworkCount: hc[r.id] ?? 0,
    orgName: r.orgId ? orgNames[r.orgId] ?? null : null,
    createdAt: r.createdAt.toISOString(),
  }))
})

export const POST = route(async (req, userId) => {
  const input = await body(req, cohortInput)
  const floor = input.floor ?? 5
  const cap = input.cap ?? 10
  if (floor > cap) throw new ApiError(400, 'invalid', 'Floor cannot exceed cap')

  if (input.orgId) {
    const { assertOrgRole } = await import('../_lib/access.js')
    await assertOrgRole(input.orgId, userId, 'tutor')
  }

  const [row] = await db
    .insert(cohorts)
    .values({
      userId,
      orgId: input.orgId || null,
      title: input.title,
      subject: input.subject || null,
      level: input.level || null,
      description: input.description || null,
      meetingLink: input.meetingLink || null,
      scheduleNote: input.scheduleNote || null,
      floor,
      cap,
      startsOn: input.startsOn || null,
      status: input.status ?? 'recruiting',
      color: input.color || '#3b82f6',
    })
    .returning({ id: cohorts.id })
  return row
})
