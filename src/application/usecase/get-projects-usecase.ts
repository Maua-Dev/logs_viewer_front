import { Project } from '@/domain/entities/project'
import { LogRepositoryInterface } from '@/domain/interfaces/log-repository-interface'

export class GetProjectsUseCase {
  constructor(private readonly logRepository: LogRepositoryInterface) {}

  async execute(): Promise<Project[]> {
    return await this.logRepository.getProjects()
  }
}
