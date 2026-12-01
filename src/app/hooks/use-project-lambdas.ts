import { useQuery } from '@tanstack/react-query'
import { LogService } from '@/services/log-service'

export function useProjectLambdas(projectId: string) {
  return useQuery({
    queryKey: ['project-lambdas', projectId],
    queryFn: () => LogService.getProjectLambdas(projectId),
    enabled: !!projectId,
    staleTime: 60 * 1000
  })
}
