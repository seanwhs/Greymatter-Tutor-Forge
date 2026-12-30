import { db } from './_lib/db.js'
import { sql } from 'drizzle-orm'

export async function GET() {
  try {
    await db.execute(sql`select 1`)
    return Response.json({ ok: true, ts: new Date().toISOString() })
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 })
  }
}
