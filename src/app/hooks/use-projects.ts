import { useQuery } from '@tanstack/react-query'
import { LogService } from '@/services/log-service'
import { ENVIRONMENT } from '@/utils/enums/environment'

export function useProjects(environment: ENVIRONMENT) {
  return useQuery({
    queryKey: ['projects', environment],
    queryFn: () => LogService.getProjects(environment),
    staleTime: 60 * 1000
  })
}
