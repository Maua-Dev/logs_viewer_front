import { useQuery } from '@tanstack/react-query'
import { LogService } from '@/services/log-service'
import { ENVIRONMENT } from '@/utils/enums/environment'

export function useProjectLambdas(environment: ENVIRONMENT, projectId: string) {
  return useQuery({
    queryKey: ['project-lambdas', environment, projectId],
    queryFn: () => LogService.getProjectLambdas(projectId, environment),
    enabled: !!projectId,
    staleTime: 60 * 1000
  })
}
