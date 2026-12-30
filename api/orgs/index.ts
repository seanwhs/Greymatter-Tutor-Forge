import { and, eq, sql } from 'drizzle-orm'
import { db } from '../_lib/db.js'
import { randomCode, slugify } from '../_lib/access.js'
import { ApiError, body, route } from '../_lib/http.js'
import { orgMembers, organizations } from '../../db/schema.js'
import { joinOrgInput, orgInput } from '../../src/lib/types.js'

export const GET = route(async (_req, userId) => {
  const rows = await db
    .select({
      id: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      inviteCode: organizations.inviteCode,
      role: orgMembers.role,
      memberCount: sql<number>`(select count(*) from org_members m where m.org_id = ${organizations.id})`.mapWith(Number),
    })
    .from(orgMembers)
    .innerJoin(organizations, eq(organizations.id, orgMembers.orgId))
    .where(eq(orgMembers.userId, userId))
    .orderBy(organizations.name)

  return rows
})

export const POST = route(async (req, userId) => {
  const action = new URL(req.url).searchParams.get('action')

  if (action === 'join') {
    const input = await body(req, joinOrgInput)
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.inviteCode, input.inviteCode.toUpperCase()))
    if (!org) throw new ApiError(404, 'not_found', 'Invalid invite code')

    const [existing] = await db
      .select({ id: orgMembers.id })
      .from(orgMembers)
      .where(and(eq(orgMembers.orgId, org.id), eq(orgMembers.userId, userId)))
    if (existing) throw new ApiError(400, 'exists', 'Already a member')

    await db.insert(orgMembers).values({ orgId: org.id, userId, role: 'tutor' })
    return { id: org.id, name: org.name }
  }

  // create org
  const input = await body(req, orgInput)
  let slug = input.slug || slugify(input.name)
  // ensure unique
  const [clash] = await db.select({ id: organizations.id }).from(organizations).where(eq(organizations.slug, slug))
  if (clash) slug = `${slug}-${randomCode(4).toLowerCase()}`

  const inviteCode = randomCode(8)
  const [org] = await db
    .insert(organizations)
    .values({ name: input.name, slug, inviteCode })
    .returning({ id: organizations.id, name: organizations.name, inviteCode: organizations.inviteCode })

  await db.insert(orgMembers).values({ orgId: org.id, userId, role: 'owner' })
  return org
})
