import { and, eq, sql } from 'drizzle-orm'
import { db } from '../db.js'
import { body } from '../http.js'
import { materials } from '../../../db/schema.js'
import { materialInput } from '../../../src/lib/types.js'
import { uuid, type Ctx } from './shared.js'

export async function getMaterials({ id }: Ctx) {
    return db
      .select({ id: materials.id, title: materials.title, url: materials.url, kind: materials.kind })
      .from(materials)
      .where(eq(materials.cohortId, id))
      .orderBy(sql`${materials.createdAt} desc`)
}

export async function postMaterial({ req, id, userId }: Ctx) {
    const input = await body(req, materialInput)
    const [row] = await db
      .insert(materials)
      .values({ userId, cohortId: id, title: input.title, url: input.url || null, kind: input.kind || 'link' })
      .returning({ id: materials.id })
    return row
}

export async function deleteMaterial({ id, material }: Ctx) {
    await db.delete(materials).where(and(eq(materials.id, uuid(material!)), eq(materials.cohortId, id)))
    return true
}
