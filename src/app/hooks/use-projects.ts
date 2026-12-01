import { useQuery } from '@tanstack/react-query'
import { LogService } from '@/services/log-service'

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: () => LogService.getProjects(),
    staleTime: 60 * 1000
  })
}
