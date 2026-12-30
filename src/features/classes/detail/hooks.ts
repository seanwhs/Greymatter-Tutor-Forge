import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useApi } from '@/lib/api'
import type { Learner } from '@/lib/types'

export function useLearners(id: string) {
  const api = useApi()
  return useQuery({ queryKey: ['learners', id], queryFn: () => api<Learner[]>(`/api/cohorts/${id}?resource=learners`) })
}

export function useInvalidate(id: string) {
  const qc = useQueryClient()
  return () => {
    for (const key of ['learners', 'sessions', 'homework', 'materials']) qc.invalidateQueries({ queryKey: [key, id] })
    qc.invalidateQueries({ queryKey: ['cohorts'] })
    qc.invalidateQueries({ queryKey: ['activity'] })
  }
}
