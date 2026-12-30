import { verifyToken } from '@clerk/backend'
import { z } from 'zod'

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fieldErrors?: unknown,
  ) {
    super(message)
  }
}

export async function requireAuth(req: Request) {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '')
  try {
    if (token) return (await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY })).sub
  } catch {
    /* invalid */
  }
  throw new ApiError(401, 'unauthorized', 'Sign in again')
}

export async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  const r = schema.safeParse(await req.json().catch(() => null))
  if (!r.success) throw new ApiError(400, 'invalid', 'Check the form', z.flattenError(r.error).fieldErrors)
  return r.data
}

export const route = (fn: (req: Request, userId: string) => Promise<unknown>) => {
  return async (req: Request) => {
    try {
      const userId = await requireAuth(req)
      const data = await fn(req, userId)
      return Response.json(data ?? null)
    } catch (e) {
      if (e instanceof ApiError) {
        return Response.json(
          { code: e.code, message: e.message, fieldErrors: e.fieldErrors },
          { status: e.status },
        )
      }
      console.error(e)
      return Response.json({ code: 'server', message: 'Something went wrong' }, { status: 500 })
    }
  }
}

export const publicRoute = (fn: (req: Request) => Promise<unknown>) => {
  return async (req: Request) => {
    try {
      const data = await fn(req)
      return Response.json(data ?? null)
    } catch (e) {
      if (e instanceof ApiError) {
        return Response.json(
          { code: e.code, message: e.message, fieldErrors: e.fieldErrors },
          { status: e.status },
        )
      }
      console.error(e)
      return Response.json({ code: 'server', message: 'Something went wrong' }, { status: 500 })
    }
  }
}
