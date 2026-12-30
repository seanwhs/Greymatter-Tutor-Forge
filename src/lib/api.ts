import { useAuth } from '@clerk/react'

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

export function useApi() {
  const { getToken } = useAuth()

  return async function api<T = unknown>(
    path: string,
    options: RequestInit & { json?: unknown } = {},
  ): Promise<T> {
    const token = await getToken()
    const headers = new Headers(options.headers)
    if (token) headers.set('Authorization', `Bearer ${token}`)
    if (options.json !== undefined) {
      headers.set('Content-Type', 'application/json')
    }

    const res = await fetch(path, {
      ...options,
      headers,
      body: options.json !== undefined ? JSON.stringify(options.json) : options.body,
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }))
      throw new ApiError(res.status, err.code || 'error', err.message || 'Request failed', err.fieldErrors)
    }

    if (res.status === 204) return undefined as T
    return res.json()
  }
}

/** Public fetch (no auth) for parent portal */
export async function publicApi<T = unknown>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new ApiError(res.status, err.code || 'error', err.message || 'Request failed')
  }
  return res.json()
}
