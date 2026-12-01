import { LambdaLogGroup } from '@/domain/entities/lambda-log-group'
import { LogRepositoryInterface } from '@/domain/interfaces/log-repository-interface'
import { ENVIRONMENT } from '@/utils/enums/environment'

export class GetProjectLambdasUseCase {
  constructor(private readonly logRepository: LogRepositoryInterface) {}

  async execute(
    projectId: string,
    environment: ENVIRONMENT
  ): Promise<LambdaLogGroup[]> {
    if (!projectId) {
      throw new Error('projectId is required')
    }
    return await this.logRepository.getProjectLambdas(projectId, environment)
  }
}
