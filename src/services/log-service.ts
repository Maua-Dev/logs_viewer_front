import { GetLogsUseCase } from '@/application/usecase/get-logs-usecase'
import { GetProjectLambdasUseCase } from '@/application/usecase/get-project-lambdas-usecase'
import { GetProjectsUseCase } from '@/application/usecase/get-projects-usecase'
import { ENVIRONMENT } from '@/utils/enums/environment'
import { LogRepositoryFactory } from '@/infrastructure/factories/log-repository-factory'

const logRepository = LogRepositoryFactory.create()

export const LogService = {
  getProjects: (environment: ENVIRONMENT) =>
    new GetProjectsUseCase(logRepository).execute(environment),
  getProjectLambdas: (projectId: string, environment: ENVIRONMENT) =>
    new GetProjectLambdasUseCase(logRepository).execute(projectId, environment),
  getLogs: (...args: Parameters<GetLogsUseCase['execute']>) =>
    new GetLogsUseCase(logRepository).execute(...args)
}
