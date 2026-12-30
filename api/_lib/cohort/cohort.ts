import { count, eq, sql } from 'drizzle-orm'
import { db } from '../db.js'
import { ApiError, body } from '../http.js'
import { cohorts, homework, sessions } from '../../../db/schema.js'
import { cohortInput, learnerInput } from '../../../src/lib/types.js'
import { lock, counts, refreshStatus, type Ctx } from './shared.js'

export async function getDefault({ id }: Ctx) {







  const [c] = await db.select().from(cohorts).where(eq(cohorts.id, id))
  const cnt = await counts(id)
  const [sc] = await db.select({ n: count() }).from(sessions).where(eq(sessions.cohortId, id))
  const [hc] = await db.select({ n: count() }).from(homework).where(eq(homework.cohortId, id))
  return {
    ...c,
    ...cnt,
    sessionCount: sc.n,
    homeworkCount: hc.n,
    createdAt: c.createdAt.toISOString(),
  }
}

export async function postDefault({ req, id, userId, access }: Ctx) {





  // default: add learner
  const input = await body(req, learnerInput)
  if (access.status === 'archived') throw new ApiError(400, 'archived', 'Class is archived')

  await db.batch([
    lock(id),
    db.execute(sql`
      insert into learners (user_id, name, contact, parent_name, parent_contact, notes, status, cohort_id)
      values (
        ${userId},
        ${input.name},
        ${input.contact || null},
        ${input.parentName || null},
        ${input.parentContact || null},
        ${input.notes || null},
        case when (select count(*) from learners where cohort_id = ${id} and status = 'confirmed') < ${access.cap}
          then 'confirmed'::seat else 'waitlisted'::seat end,
        ${id}
      )
    `),
  ])
  await refreshStatus(id, userId)
  return true
}

export async function patchDefault({ req, id, userId }: Ctx) {







  // default: update cohort
  const input = await body(req, cohortInput.partial())
  if (input.floor !== undefined && input.cap !== undefined && input.floor > input.cap) {
    throw new ApiError(400, 'invalid', 'Floor cannot exceed cap')
  }
  await db
    .update(cohorts)
    .set({
      ...(input.title !== undefined && { title: input.title }),
      ...(input.subject !== undefined && { subject: input.subject || null }),
      ...(input.level !== undefined && { level: input.level || null }),
      ...(input.description !== undefined && { description: input.description || null }),
      ...(input.meetingLink !== undefined && { meetingLink: input.meetingLink || null }),
      ...(input.scheduleNote !== undefined && { scheduleNote: input.scheduleNote || null }),
      ...(input.floor !== undefined && { floor: input.floor }),
      ...(input.cap !== undefined && { cap: input.cap }),
      ...(input.startsOn !== undefined && { startsOn: input.startsOn || null }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.orgId !== undefined && { orgId: input.orgId }),
    })
    .where(eq(cohorts.id, id))
  if (input.status !== 'archived') await refreshStatus(id, userId)
  return true
}

export async function deleteDefault({ id }: Ctx) {






  await db.delete(cohorts).where(eq(cohorts.id, id))
  return true
}
