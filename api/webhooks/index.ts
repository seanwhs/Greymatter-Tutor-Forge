import { and, eq } from 'drizzle-orm'
import { db } from '../_lib/db.js'
import { body, route } from '../_lib/http.js'
import { webhookEndpoints } from '../../db/schema.js'
import { webhookInput } from '../../src/lib/types.js'

export const GET = route(async (_req, userId) => {
  const rows = await db
    .select({
      id: webhookEndpoints.id,
      url: webhookEndpoints.url,
      events: webhookEndpoints.events,
      active: webhookEndpoints.active,
      createdAt: webhookEndpoints.createdAt,
    })
    .from(webhookEndpoints)
    .where(eq(webhookEndpoints.userId, userId))
    .orderBy(webhookEndpoints.createdAt)

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))
})

export const POST = route(async (req, userId) => {
  const input = await body(req, webhookInput)
  const [row] = await db
    .insert(webhookEndpoints)
    .values({
      userId,
      url: input.url,
      events: input.events || 'session.reminder,homework.due,class.opened,homework.assigned',
      secret: input.secret || null,
      active: input.active ?? true,
    })
    .returning({ id: webhookEndpoints.id })
  return row
})

export const DELETE = route(async (req, userId) => {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return false
  await db
    .delete(webhookEndpoints)
    .where(and(eq(webhookEndpoints.id, id), eq(webhookEndpoints.userId, userId)))
  return true
})
