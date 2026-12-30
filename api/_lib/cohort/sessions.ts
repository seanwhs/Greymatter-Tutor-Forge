import { and, eq, sql } from 'drizzle-orm'
import { db } from '../db.js'
import { ApiError, body } from '../http.js'
import { attendance, learners, sessions } from '../../../db/schema.js'
import { attendanceInput, sessionInput } from '../../../src/lib/types.js'
import { uuid, type Ctx } from './shared.js'

export async function getSessions({ id }: Ctx) {
    return db
      .select({
        id: sessions.id,
        title: sessions.title,
        heldOn: sessions.heldOn,
        notes: sessions.notes,
        presentCount: sql<number>`(select count(*) from attendance a where a.session_id = ${sessions.id} and a.present)`.mapWith(Number),
        totalCount: sql<number>`(select count(*) from attendance a where a.session_id = ${sessions.id})`.mapWith(Number),
      })
      .from(sessions)
      .where(eq(sessions.cohortId, id))
      .orderBy(sql`${sessions.heldOn} desc`)
}

export async function getAttendance({ req, id }: Ctx) {
    const sessionId = uuid(new URL(req.url).searchParams.get('session') || '')
    const [s] = await db
      .select({ id: sessions.id })
      .from(sessions)
      .where(and(eq(sessions.id, sessionId), eq(sessions.cohortId, id)))
    if (!s) throw new ApiError(404, 'not_found', 'Session not found')

    const roster = await db
      .select({ id: learners.id, name: learners.name })
      .from(learners)
      .where(and(eq(learners.cohortId, id), eq(learners.status, 'confirmed')))
      .orderBy(learners.name)

    const existing = await db.select().from(attendance).where(eq(attendance.sessionId, sessionId))
    const map = Object.fromEntries(existing.map((a) => [a.learnerId, a]))

    return roster.map((l) => ({
      learnerId: l.id,
      name: l.name,
      present: map[l.id]?.present ?? true,
      note: map[l.id]?.note ?? null,
    }))
}

export async function postSession({ req, id, userId }: Ctx) {
    const input = await body(req, sessionInput)
    const [row] = await db
      .insert(sessions)
      .values({ userId, cohortId: id, title: input.title, heldOn: input.heldOn, notes: input.notes || null })
      .returning({ id: sessions.id })

    const confirmed = await db
      .select({ id: learners.id })
      .from(learners)
      .where(and(eq(learners.cohortId, id), eq(learners.status, 'confirmed')))
    if (confirmed.length) {
      await db.insert(attendance).values(confirmed.map((l) => ({ sessionId: row.id, learnerId: l.id, present: true })))
    }
    return row
}

export async function patchAttendance({ req, id, target }: Ctx) {
    const sessionId = uuid(target!)
    const input = await body(req, attendanceInput)
    const [s] = await db
      .select({ id: sessions.id })
      .from(sessions)
      .where(and(eq(sessions.id, sessionId), eq(sessions.cohortId, id)))
    if (!s) throw new ApiError(404, 'not_found', 'Session not found')

    const roster = await db.select({ id: learners.id }).from(learners).where(eq(learners.cohortId, id))
  const allowed = new Set(roster.map((l) => l.id))
  if (input.records.some((r) => !allowed.has(r.learnerId))) throw new ApiError(400, 'invalid', 'Learner is not in this class')

  await db.delete(attendance).where(eq(attendance.sessionId, sessionId))
    if (input.records.length) {
      await db.insert(attendance).values(
        input.records.map((r) => ({
          sessionId,
          learnerId: r.learnerId,
          present: r.present,
          note: r.note || null,
        })),
      )
    }
    return true
}

export async function patchSession({ req, id, target }: Ctx) {
    const input = await body(req, sessionInput.partial())
    await db
      .update(sessions)
      .set({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.heldOn !== undefined && { heldOn: input.heldOn }),
        ...(input.notes !== undefined && { notes: input.notes || null }),
      })
      .where(and(eq(sessions.id, uuid(target!)), eq(sessions.cohortId, id)))
    return true
}

export async function deleteSession({ id, session }: Ctx) {
    await db.delete(sessions).where(and(eq(sessions.id, uuid(session!)), eq(sessions.cohortId, id)))
    return true
}
