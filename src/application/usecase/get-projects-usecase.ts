import { Project } from '@/domain/entities/project'
import { LogRepositoryInterface } from '@/domain/interfaces/log-repository-interface'
import { ENVIRONMENT } from '@/utils/enums/environment'

export class GetProjectsUseCase {
  constructor(private readonly logRepository: LogRepositoryInterface) {}

  async execute(environment: ENVIRONMENT): Promise<Project[]> {
    return await this.logRepository.getProjects(environment)
  }
}
