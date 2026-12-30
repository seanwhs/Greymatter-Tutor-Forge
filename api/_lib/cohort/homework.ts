import { and, eq, sql } from 'drizzle-orm'
import { db } from '../db.js'
import { ApiError, body } from '../http.js'
import { dispatchWebhooks } from '../notify.js'
import { homework, homeworkCompletions, learners } from '../../../db/schema.js'
import { homeworkInput, homeworkStatusInput } from '../../../src/lib/types.js'
import { uuid, type Ctx } from './shared.js'

export async function getHomework({ id }: Ctx) {
    const list = await db
      .select({
        id: homework.id,
        title: homework.title,
        description: homework.description,
        dueOn: homework.dueOn,
        sessionId: homework.sessionId,
        createdAt: homework.createdAt,
        assigned: sql<number>`(select count(*) from homework_completions hc where hc.homework_id = ${homework.id})`.mapWith(Number),
        submitted: sql<number>`(select count(*) from homework_completions hc where hc.homework_id = ${homework.id} and hc.status in ('submitted','checked','returned'))`.mapWith(Number),
        checked: sql<number>`(select count(*) from homework_completions hc where hc.homework_id = ${homework.id} and hc.status in ('checked','returned'))`.mapWith(Number),
      })
      .from(homework)
      .where(eq(homework.cohortId, id))
      .orderBy(sql`${homework.createdAt} desc`)

    return list.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() }))
}

export async function getHomeworkDetail({ req, id }: Ctx) {
    const hwId = uuid(new URL(req.url).searchParams.get('hw') || '')
    const [h] = await db.select().from(homework).where(and(eq(homework.id, hwId), eq(homework.cohortId, id)))
    if (!h) throw new ApiError(404, 'not_found', 'Homework not found')

    const completions = await db
      .select({
        learnerId: homeworkCompletions.learnerId,
        name: learners.name,
        status: homeworkCompletions.status,
        note: homeworkCompletions.note,
        submittedAt: homeworkCompletions.submittedAt,
        checkedAt: homeworkCompletions.checkedAt,
      })
      .from(homeworkCompletions)
      .innerJoin(learners, eq(learners.id, homeworkCompletions.learnerId))
      .where(eq(homeworkCompletions.homeworkId, hwId))
      .orderBy(learners.name)

    return {
      id: h.id,
      title: h.title,
      description: h.description,
      dueOn: h.dueOn,
      sessionId: h.sessionId,
      assigned: completions.length,
      submitted: completions.filter((c) => ['submitted', 'checked', 'returned'].includes(c.status)).length,
      checked: completions.filter((c) => ['checked', 'returned'].includes(c.status)).length,
      createdAt: h.createdAt.toISOString(),
      completions: completions.map((c) => ({
        ...c,
        submittedAt: c.submittedAt?.toISOString() ?? null,
        checkedAt: c.checkedAt?.toISOString() ?? null,
      })),
    }
}

export async function postHomework({ req, id, userId, access }: Ctx) {
    const input = await body(req, homeworkInput)
    const [row] = await db
      .insert(homework)
      .values({
        userId,
        cohortId: id,
        title: input.title,
        description: input.description || null,
        dueOn: input.dueOn || null,
        sessionId: input.sessionId || null,
      })
      .returning({ id: homework.id })

    // seed completions for confirmed learners
    const confirmed = await db
      .select({ id: learners.id })
      .from(learners)
      .where(and(eq(learners.cohortId, id), eq(learners.status, 'confirmed')))
    if (confirmed.length) {
      await db.insert(homeworkCompletions).values(
        confirmed.map((l) => ({ homeworkId: row.id, learnerId: l.id, status: 'assigned' as const })),
      )
    }

    await dispatchWebhooks(userId, access.orgId, 'homework.assigned', {
      cohortId: id,
      homeworkId: row.id,
      title: input.title,
      dueOn: input.dueOn || null,
    })
    return row
}

export async function patchHomeworkStatus({ req, id, target }: Ctx) {
    const hwId = uuid(target!)
    const input = await body(req, homeworkStatusInput)
    const [h] = await db.select({ id: homework.id }).from(homework).where(and(eq(homework.id, hwId), eq(homework.cohortId, id)))
    if (!h) throw new ApiError(404, 'not_found', 'Homework not found')

    const now = new Date()
    await db
      .update(homeworkCompletions)
      .set({
        status: input.status,
        note: input.note || null,
        ...(input.status === 'submitted' && { submittedAt: now }),
        ...(input.status === 'checked' || input.status === 'returned' ? { checkedAt: now } : {}),
      })
      .where(and(eq(homeworkCompletions.homeworkId, hwId), eq(homeworkCompletions.learnerId, input.learnerId)))
    return true
}

export async function deleteHw({ id, hw }: Ctx) {
    await db.delete(homework).where(and(eq(homework.id, uuid(hw!)), eq(homework.cohortId, id)))
    return true
}
