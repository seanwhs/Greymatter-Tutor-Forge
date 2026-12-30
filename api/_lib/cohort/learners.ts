import { and, eq, sql } from 'drizzle-orm'
import { db } from '../db.js'
import { assertCohortAccess, randomToken } from '../access.js'
import { ApiError, body } from '../http.js'
import { logWhatsAppIntent } from '../notify.js'
import { learners, parentLinks } from '../../../db/schema.js'
import { learnerInput, parentLinkInput } from '../../../src/lib/types.js'
import { uuid, lock, counts, refreshStatus, type Ctx } from './shared.js'

export async function getLearners({ id }: Ctx) {
    const rows = await db
      .select({
        id: learners.id,
        name: learners.name,
        contact: learners.contact,
        parentName: learners.parentName,
        parentContact: learners.parentContact,
        notes: learners.notes,
        status: learners.status,
        createdAt: learners.createdAt,
      })
      .from(learners)
      .where(eq(learners.cohortId, id))
      .orderBy(sql`case when status = 'confirmed' then 0 else 1 end, created_at`)

    const links = await db
      .select({ learnerId: parentLinks.learnerId, token: parentLinks.token })
      .from(parentLinks)
      .where(
        sql`${parentLinks.learnerId} in (select id from learners where cohort_id = ${id})`,
      )
    const linkMap = Object.fromEntries(links.map((l) => [l.learnerId, l.token]))

    return rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      parentLinkToken: linkMap[r.id] || null,
    }))
}

export async function postParentLink({ req, id }: Ctx) {
    const learnerId = uuid(new URL(req.url).searchParams.get('learner') || '')
    const input = await body(req, parentLinkInput)
    const [l] = await db
      .select({ id: learners.id })
      .from(learners)
      .where(and(eq(learners.id, learnerId), eq(learners.cohortId, id)))
    if (!l) throw new ApiError(404, 'not_found', 'Learner not found')

    // revoke existing
    await db.delete(parentLinks).where(eq(parentLinks.learnerId, learnerId))

    const token = randomToken(24)
    const days = 90
    const expiresAt = new Date(Date.now() + days * 86400000)
    await db.insert(parentLinks).values({
      learnerId,
      token,
      label: input.label || null,
      expiresAt,
    })
    return { token, expiresAt: expiresAt.toISOString() }
}

export async function patchLearner({ req, id, target }: Ctx) {
    const input = await body(req, learnerInput.partial())
    await db
      .update(learners)
      .set({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.contact !== undefined && { contact: input.contact || null }),
        ...(input.parentName !== undefined && { parentName: input.parentName || null }),
        ...(input.parentContact !== undefined && { parentContact: input.parentContact || null }),
        ...(input.notes !== undefined && { notes: input.notes || null }),
      })
      .where(and(eq(learners.id, uuid(target!)), eq(learners.cohortId, id)))
    return true
}

export async function patchPromote({ id, userId, target }: Ctx) {
    const access = await assertCohortAccess(id, userId)
    if (access.status === 'archived') throw new ApiError(400, 'archived', 'Class is archived')
    const { confirmed } = await counts(id)
    if (confirmed >= access.cap) throw new ApiError(400, 'full', 'No free seats — remove someone first')

    await db
      .update(learners)
      .set({ status: 'confirmed' })
      .where(and(eq(learners.id, uuid(target!)), eq(learners.cohortId, id), eq(learners.status, 'waitlisted')))
    await refreshStatus(id, userId)
    return true
}

export async function patchReminder({ req, id, userId }: Ctx) {
    // Log WhatsApp intent + return suggested message; actual send is via wa.me link in UI
    const kind = new URL(req.url).searchParams.get('kind') || 'session'
    const learnerId = new URL(req.url).searchParams.get('learner')
    await logWhatsAppIntent(userId, kind, {
      cohortId: id,
      learnerId: learnerId || undefined,
      payload: JSON.stringify({ kind, at: new Date().toISOString() }),
    })
    return { logged: true }
}

export async function deleteLearner({ id, userId, learner }: Ctx) {
    const access = await assertCohortAccess(id, userId)
    await db.batch([
      lock(id),
      db.delete(learners).where(and(eq(learners.id, uuid(learner!)), eq(learners.cohortId, id))),
      db.execute(sql`
        update learners set status = 'confirmed', updated_at = now()
        where id in (
          select id from learners
          where cohort_id = ${id} and status = 'waitlisted'
          order by created_at
          limit greatest(0, ${access.cap} - (select count(*) from learners where cohort_id = ${id} and status = 'confirmed'))
        )
      `),
    ])
    await refreshStatus(id, userId)
    return true
}

export async function deleteParentLink({ parentLink }: Ctx) {
    await db.delete(parentLinks).where(eq(parentLinks.learnerId, uuid(parentLink!)))
    return true
}
