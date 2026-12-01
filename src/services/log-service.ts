import { GetLogsUseCase } from '@/application/usecase/get-logs-usecase'
import { GetProjectLambdasUseCase } from '@/application/usecase/get-project-lambdas-usecase'
import { GetProjectsUseCase } from '@/application/usecase/get-projects-usecase'
import { LogRepositoryFactory } from '@/infrastructure/factories/log-repository-factory'

const logRepository = LogRepositoryFactory.create()

export const LogService = {
  getProjects: () => new GetProjectsUseCase(logRepository).execute(),
  getProjectLambdas: (projectId: string) =>
    new GetProjectLambdasUseCase(logRepository).execute(projectId),
  getLogs: (...args: Parameters<GetLogsUseCase['execute']>) =>
    new GetLogsUseCase(logRepository).execute(...args)
}
