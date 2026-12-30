import { and, eq, gt, isNull, or, sql } from 'drizzle-orm'
import { db } from '../_lib/db.js'
import { ApiError, publicRoute } from '../_lib/http.js'
import {
  attendance,
  cohorts,
  homework,
  homeworkCompletions,
  learners,
  materials,
  parentLinks,
  sessions,
} from '../../db/schema.js'

export const GET = publicRoute(async (req) => {
  const token = new URL(req.url).pathname.split('/').filter(Boolean).pop()!
  if (!token || token.length < 16) throw new ApiError(404, 'not_found', 'Link not found')

  const [link] = await db
    .select()
    .from(parentLinks)
    .where(
      and(
        eq(parentLinks.token, token),
        or(isNull(parentLinks.expiresAt), gt(parentLinks.expiresAt, new Date())),
      ),
    )
  if (!link) throw new ApiError(404, 'not_found', 'This parent link is invalid or expired')

  // touch last accessed
  await db.update(parentLinks).set({ lastAccessedAt: new Date() }).where(eq(parentLinks.id, link.id))

  const [learner] = await db.select().from(learners).where(eq(learners.id, link.learnerId))
  if (!learner) throw new ApiError(404, 'not_found', 'Learner not found')

  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, learner.cohortId))
  if (!cohort) throw new ApiError(404, 'not_found', 'Class not found')

  const sessionRows = await db
    .select({
      title: sessions.title,
      heldOn: sessions.heldOn,
      present: attendance.present,
      note: attendance.note,
    })
    .from(sessions)
    .leftJoin(
      attendance,
      and(eq(attendance.sessionId, sessions.id), eq(attendance.learnerId, learner.id)),
    )
    .where(eq(sessions.cohortId, cohort.id))
    .orderBy(sql`${sessions.heldOn} desc`)
    .limit(20)

  const hwRows = await db
    .select({
      title: homework.title,
      description: homework.description,
      dueOn: homework.dueOn,
      status: homeworkCompletions.status,
      note: homeworkCompletions.note,
    })
    .from(homework)
    .leftJoin(
      homeworkCompletions,
      and(eq(homeworkCompletions.homeworkId, homework.id), eq(homeworkCompletions.learnerId, learner.id)),
    )
    .where(eq(homework.cohortId, cohort.id))
    .orderBy(sql`${homework.createdAt} desc`)
    .limit(20)

  const mats = await db
    .select({ title: materials.title, url: materials.url })
    .from(materials)
    .where(eq(materials.cohortId, cohort.id))
    .orderBy(sql`${materials.createdAt} desc`)
    .limit(30)

  return {
    learner: { id: learner.id, name: learner.name, status: learner.status },
    cohort: {
      title: cohort.title,
      subject: cohort.subject,
      level: cohort.level,
      scheduleNote: cohort.scheduleNote,
      meetingLink: cohort.meetingLink,
      status: cohort.status,
    },
    sessions: sessionRows.map((s) => ({
      title: s.title,
      heldOn: s.heldOn,
      present: s.present ?? null,
      note: s.note ?? null,
    })),
    homework: hwRows.map((h) => ({
      title: h.title,
      description: h.description,
      dueOn: h.dueOn,
      status: h.status || 'assigned',
      note: h.note,
    })),
    materials: mats,
  }
})
