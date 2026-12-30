import { and, eq } from 'drizzle-orm'
import { db } from './db.js'
import { reminderLog, webhookEndpoints } from '../../db/schema.js'

export async function logWhatsAppIntent(
  userId: string,
  event: string,
  opts: { cohortId?: string; learnerId?: string; payload?: string } = {},
) {
  await db.insert(reminderLog).values({
    userId,
    cohortId: opts.cohortId || null,
    learnerId: opts.learnerId || null,
    channel: 'whatsapp',
    event,
    payload: opts.payload || null,
    status: 'queued',
  })
}

export async function dispatchWebhooks(
  userId: string,
  orgId: string | null | undefined,
  event: string,
  data: Record<string, unknown>,
) {
  const endpoints = await db
    .select()
    .from(webhookEndpoints)
    .where(
      and(
        eq(webhookEndpoints.active, true),
        orgId
          ? eq(webhookEndpoints.orgId, orgId)
          : eq(webhookEndpoints.userId, userId),
      ),
    )

  for (const ep of endpoints) {
    if (!ep.events.split(',').map((e) => e.trim()).includes(event)) continue
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (ep.secret) headers['x-tutorforge-secret'] = ep.secret
      await fetch(ep.url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ event, data, timestamp: new Date().toISOString() }),
      })
      await db.insert(reminderLog).values({
        userId,
        cohortId: (data.cohortId as string) || null,
        channel: 'webhook',
        event,
        payload: JSON.stringify(data),
        status: 'sent',
      })
    } catch {
      await db.insert(reminderLog).values({
        userId,
        channel: 'webhook',
        event,
        payload: JSON.stringify(data),
        status: 'failed',
      })
    }
  }
}
