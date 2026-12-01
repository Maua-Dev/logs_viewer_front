import { LambdaLogGroup } from '@/domain/entities/lambda-log-group'
import { LogRepositoryInterface } from '@/domain/interfaces/log-repository-interface'

export class GetProjectLambdasUseCase {
  constructor(private readonly logRepository: LogRepositoryInterface) {}

  async execute(projectId: string): Promise<LambdaLogGroup[]> {
    if (!projectId) {
      throw new Error('projectId is required')
    }
    return await this.logRepository.getProjectLambdas(projectId)
  }
}
