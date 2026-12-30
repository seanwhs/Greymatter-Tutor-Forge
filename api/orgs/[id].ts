import { and, eq } from 'drizzle-orm'
import { db } from '../_lib/db.js'
import { assertOrgRole, randomCode } from '../_lib/access.js'
import { ApiError, body, route } from '../_lib/http.js'
import { orgMembers, organizations } from '../../db/schema.js'
import { orgInput } from '../../src/lib/types.js'
import { z } from 'zod'

const uuid = (s: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(s)) throw new ApiError(400, 'invalid', 'Bad id')
  return s
}

export const GET = route(async (req, userId) => {
  const id = uuid(new URL(req.url).pathname.split('/').filter(Boolean).pop()!)
  await assertOrgRole(id, userId, 'tutor')

  const resource = new URL(req.url).searchParams.get('resource')
  if (resource === 'members') {
    return db
      .select({
        id: orgMembers.id,
        userId: orgMembers.userId,
        role: orgMembers.role,
        displayName: orgMembers.displayName,
        createdAt: orgMembers.createdAt,
      })
      .from(orgMembers)
      .where(eq(orgMembers.orgId, id))
      .orderBy(orgMembers.createdAt)
      .then((rows) => rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })))
  }

  const [org] = await db.select().from(organizations).where(eq(organizations.id, id))
  if (!org) throw new ApiError(404, 'not_found', 'Organisation not found')
  const [me] = await db
    .select({ role: orgMembers.role })
    .from(orgMembers)
    .where(and(eq(orgMembers.orgId, id), eq(orgMembers.userId, userId)))
  return { ...org, role: me.role }
})

export const PATCH = route(async (req, userId) => {
  const id = uuid(new URL(req.url).pathname.split('/').filter(Boolean).pop()!)
  await assertOrgRole(id, userId, 'admin')
  const resource = new URL(req.url).searchParams.get('resource')
  const target = new URL(req.url).searchParams.get('target')

  if (resource === 'member' && target) {
    await assertOrgRole(id, userId, 'owner')
    const input = await body(req, z.object({ role: z.enum(['admin', 'tutor']) }))
    await db
      .update(orgMembers)
      .set({ role: input.role })
      .where(and(eq(orgMembers.id, uuid(target)), eq(orgMembers.orgId, id)))
    return true
  }

  if (resource === 'rotate-invite') {
    await assertOrgRole(id, userId, 'admin')
    const code = randomCode(8)
    await db.update(organizations).set({ inviteCode: code }).where(eq(organizations.id, id))
    return { inviteCode: code }
  }

  const input = await body(req, orgInput.partial())
  await db
    .update(organizations)
    .set({
      ...(input.name !== undefined && { name: input.name }),
    })
    .where(eq(organizations.id, id))
  return true
})

export const DELETE = route(async (req, userId) => {
  const id = uuid(new URL(req.url).pathname.split('/').filter(Boolean).pop()!)
  const member = new URL(req.url).searchParams.get('member')

  if (member) {
    await assertOrgRole(id, userId, 'admin')
    // cannot remove owner
    const [m] = await db
      .select({ role: orgMembers.role, userId: orgMembers.userId })
      .from(orgMembers)
      .where(and(eq(orgMembers.id, uuid(member)), eq(orgMembers.orgId, id)))
    if (!m) throw new ApiError(404, 'not_found', 'Member not found')
    if (m.role === 'owner') throw new ApiError(400, 'invalid', 'Cannot remove the owner')
    if (m.userId === userId) throw new ApiError(400, 'invalid', 'Leave the org instead')
    await db.delete(orgMembers).where(eq(orgMembers.id, uuid(member)))
    return true
  }

  // leave org
  const leave = new URL(req.url).searchParams.get('leave')
  if (leave === '1') {
    const [m] = await db
      .select({ role: orgMembers.role })
      .from(orgMembers)
      .where(and(eq(orgMembers.orgId, id), eq(orgMembers.userId, userId)))
    if (!m) throw new ApiError(404, 'not_found', 'Not a member')
    if (m.role === 'owner') throw new ApiError(400, 'invalid', 'Transfer ownership or delete the org first')
    await db.delete(orgMembers).where(and(eq(orgMembers.orgId, id), eq(orgMembers.userId, userId)))
    return true
  }

  // delete org — owner only
  await assertOrgRole(id, userId, 'owner')
  await db.delete(organizations).where(eq(organizations.id, id))
  return true
})
