import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { LogService } from '@/services/log-service'
import { LOG_LEVEL } from '@/utils/enums/log-level'
import { ENVIRONMENT } from '@/utils/enums/environment'
import { ResolvedTimeRange } from '../utils/time-range'

export type LogQueryParams = {
  environment: ENVIRONMENT
  projectId: string
  // vazio = todas as Lambdas do projeto
  logGroupName: string
  range: ResolvedTimeRange | null
  filter: string
  level: LOG_LEVEL | ''
  limit: number
}

export function useLogs(params: LogQueryParams) {
  const { environment, projectId, logGroupName, range, filter, level, limit } =
    params

  return useInfiniteQuery({
    // o intervalo (range) faz parte da chave: "atualizar" gera um intervalo novo e uma busca nova,
    // sem reaproveitar next_token de uma janela de tempo diferente
    queryKey: [
      'logs',
      environment,
      projectId,
      logGroupName,
      range,
      filter,
      level,
      limit
    ],
    queryFn: ({ pageParam }) =>
      LogService.getLogs({
        environment,
        logGroupName: logGroupName || undefined,
        projectId: logGroupName ? undefined : projectId,
        startTime: range?.startTime,
        endTime: range?.endTime,
        filter,
        level: level || undefined,
        limit,
        nextToken: pageParam
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken ?? undefined,
    enabled: !!projectId && !!range,
    placeholderData: keepPreviousData
  })
}
