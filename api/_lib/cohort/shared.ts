import { eq, sql } from 'drizzle-orm'
import { db } from '../db.js'
import { assertCohortAccess } from '../access.js'
import { ApiError } from '../http.js'
import { dispatchWebhooks } from '../notify.js'
import { cohorts, learners } from '../../../db/schema.js'

export type Ctx = {
  req: Request
  id: string
  userId: string
  access: Awaited<ReturnType<typeof assertCohortAccess>>
  target: string | null
  learner: string | null
  session: string | null
  material: string | null
  hw: string | null
  parentLink: string | null
}

export const uuid = (s: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(s)) throw new ApiError(400, 'invalid', 'Bad id')
  return s
}

export const lock = (id: string) => db.execute(sql`select id from cohorts where id = ${id} for update`)

export async function counts(id: string) {
  const [c] = await db
    .select({
      confirmed: sql<number>`count(*) filter (where status = 'confirmed')`.mapWith(Number),
      waitlisted: sql<number>`count(*) filter (where status = 'waitlisted')`.mapWith(Number),
    })
    .from(learners)
    .where(eq(learners.cohortId, id))
  return c
}

export async function refreshStatus(id: string, userId: string) {
  const [c] = await db
    .select({ floor: cohorts.floor, cap: cohorts.cap, status: cohorts.status, orgId: cohorts.orgId, title: cohorts.title })
    .from(cohorts)
    .where(eq(cohorts.id, id))
  if (!c || c.status === 'archived') return
  const { confirmed } = await counts(id)
  let next: 'recruiting' | 'open' | 'full' = 'recruiting'
  if (confirmed >= c.cap) next = 'full'
  else if (confirmed >= c.floor) next = 'open'
  if (next !== c.status) {
    await db.update(cohorts).set({ status: next }).where(eq(cohorts.id, id))
    if (next === 'open' && c.status === 'recruiting') {
      await dispatchWebhooks(userId, c.orgId, 'class.opened', {
        cohortId: id,
        title: c.title,
        confirmed,
      })
    }
  }
}

