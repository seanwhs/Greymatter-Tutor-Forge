import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useApi } from '@/lib/api'
import { useInvalidate } from './hooks'

/** One write to a class. `query` is appended to /api/cohorts/:id */
export function useAction(id: string) {
  const api = useApi()
  const invalidate = useInvalidate(id)
  return useMutation({
    mutationFn: ({ query = '', method, json }: { query?: string; method: string; json?: unknown; done: string }) =>
      api(`/api/cohorts/${id}${query}`, { method, json }),
    onSuccess: (_, v) => {
      invalidate()
      toast.success(v.done)
    },
    onError: (e: Error) => toast.error(e.message),
  })
}
