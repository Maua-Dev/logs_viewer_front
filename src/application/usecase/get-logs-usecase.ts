import {
  GetLogsParams,
  LogRepositoryInterface,
  LogsPage
} from '@/domain/interfaces/log-repository-interface'

export class GetLogsUseCase {
  constructor(private readonly logRepository: LogRepositoryInterface) {}

  async execute(params: GetLogsParams): Promise<LogsPage> {
    if (!params.environment) {
      throw new Error('environment is required')
    }

    if (!params.logGroupName && !params.projectId) {
      throw new Error('logGroupName or projectId is required')
    }

    if (
      params.startTime &&
      params.endTime &&
      new Date(params.startTime).getTime() >= new Date(params.endTime).getTime()
    ) {
      throw new Error('startTime must be before endTime')
    }

    return await this.logRepository.getLogs({
      ...params,
      filter: params.filter?.trim() || undefined
    })
  }
}
