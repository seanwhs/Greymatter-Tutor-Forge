import { assertCohortAccess } from '../_lib/access.js'
import { route } from '../_lib/http.js'
import { uuid, type Ctx } from '../_lib/cohort/shared.js'
import * as learners from '../_lib/cohort/learners.js'
import * as sessions from '../_lib/cohort/sessions.js'
import * as materials from '../_lib/cohort/materials.js'
import * as homework from '../_lib/cohort/homework.js'
import * as cohort from '../_lib/cohort/cohort.js'

type Handler = (ctx: Ctx) => Promise<unknown>

async function context(req: Request, userId: string) {
  const url = new URL(req.url)
  const id = uuid(url.pathname.split('/').filter(Boolean).pop()!)
  const q = (k: string) => url.searchParams.get(k)
  const ctx: Ctx = {
    req, id, userId,
    access: await assertCohortAccess(id, userId),
    target: q('target'), learner: q('learner'), session: q('session'),
    material: q('material'), hw: q('homework'), parentLink: q('parent-link'),
  }
  return { ctx, q }
}

const getRoutes: Record<string, Handler> = {
  'learners': learners.getLearners,
  'sessions': sessions.getSessions,
  'materials': materials.getMaterials,
  'homework': homework.getHomework,
  'homework-detail': homework.getHomeworkDetail,
  'attendance': sessions.getAttendance,
}

const postRoutes: Record<string, Handler> = {
  'session': sessions.postSession,
  'material': materials.postMaterial,
  'homework': homework.postHomework,
  'parent-link': learners.postParentLink,
}

const patchRoutes: Record<string, Handler> = {
  'learner': learners.patchLearner,
  'promote': learners.patchPromote,
  'attendance': sessions.patchAttendance,
  'session': sessions.patchSession,
  'homework-status': homework.patchHomeworkStatus,
  'reminder': learners.patchReminder,
}

// these fall back to a class update when no target is given
const needsTarget = new Set(['learner', 'promote', 'attendance', 'session', 'homework-status'])

export const GET = route(async (req, userId) => {
  const { ctx, q } = await context(req, userId)
  const key = q('resource')
  const handler = key ? getRoutes[key] : undefined
  return (handler ?? cohort.getDefault)(ctx)
})

export const POST = route(async (req, userId) => {
  const { ctx, q } = await context(req, userId)
  const key = q('resource')
  const handler = key ? postRoutes[key] : undefined
  return (handler ?? cohort.postDefault)(ctx)
})

export const PATCH = route(async (req, userId) => {
  const { ctx, q } = await context(req, userId)
  const key = q('resource')
  const handler = key && !(needsTarget.has(key) && !ctx.target) ? patchRoutes[key] : undefined
  return (handler ?? cohort.patchDefault)(ctx)
})

export const DELETE = route(async (req, userId) => {
  const { ctx } = await context(req, userId)
  if (ctx.learner) return learners.deleteLearner(ctx)
  if (ctx.session) return sessions.deleteSession(ctx)
  if (ctx.material) return materials.deleteMaterial(ctx)
  if (ctx.hw) return homework.deleteHw(ctx)
  if (ctx.parentLink) return learners.deleteParentLink(ctx)
  return cohort.deleteDefault(ctx)
})
