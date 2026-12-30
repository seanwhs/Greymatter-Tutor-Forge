import { and, eq } from 'drizzle-orm'
import { db } from './db.js'
import { ApiError } from './http.js'
import { cohorts, orgMembers } from '../../db/schema.js'

/** Returns cohort row if user owns it personally or is a member of its org. */
export async function assertCohortAccess(cohortId: string, userId: string) {
  const [row] = await db
    .select({
      id: cohorts.id,
      userId: cohorts.userId,
      orgId: cohorts.orgId,
      status: cohorts.status,
      cap: cohorts.cap,
      floor: cohorts.floor,
      title: cohorts.title,
    })
    .from(cohorts)
    .where(eq(cohorts.id, cohortId))

  if (!row) throw new ApiError(404, 'not_found', 'Class not found')

  if (row.userId === userId) return row

  if (row.orgId) {
    const [m] = await db
      .select({ role: orgMembers.role })
      .from(orgMembers)
      .where(and(eq(orgMembers.orgId, row.orgId), eq(orgMembers.userId, userId)))
    if (m) return { ...row, role: m.role }
  }

  throw new ApiError(404, 'not_found', 'Class not found')
}

export async function userOrgIds(userId: string) {
  const rows = await db
    .select({ orgId: orgMembers.orgId })
    .from(orgMembers)
    .where(eq(orgMembers.userId, userId))
  return rows.map((r) => r.orgId)
}

export async function assertOrgRole(
  orgId: string,
  userId: string,
  min: 'tutor' | 'admin' | 'owner' = 'tutor',
) {
  const [m] = await db
    .select({ role: orgMembers.role })
    .from(orgMembers)
    .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.userId, userId)))
  if (!m) throw new ApiError(403, 'forbidden', 'Not a member of this organisation')
  const rank = { tutor: 1, admin: 2, owner: 3 }
  if (rank[m.role] < rank[min]) throw new ApiError(403, 'forbidden', 'Insufficient role')
  return m.role
}

export function randomCode(len = 8) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < len; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)]
  return s
}

export function randomToken(len = 32) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let s = ''
  for (let i = 0; i < len; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)]
  return s
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'org'
  )
}
