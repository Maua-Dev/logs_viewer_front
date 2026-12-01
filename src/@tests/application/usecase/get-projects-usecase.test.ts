import { expect, it, describe } from 'vitest'
import { LogRepositoryMock } from '@/infrastructure/repositories/mock/log-repository-mock'
import { GetProjectsUseCase } from '@/application/usecase/get-projects-usecase'

import { ENVIRONMENT } from '@/utils/enums/environment'

describe('get projects use case', () => {
  it('should return the projects with their components', async () => {
    const useCase = new GetProjectsUseCase(new LogRepositoryMock())

    const projects = await useCase.execute(ENVIRONMENT.PRD)

    expect(projects).toHaveLength(2)
    expect(projects[0].projectId).toBe('reservation')
    expect(projects[0].components.map((component) => component.repo)).toEqual([
      'reservation_api',
      'reservation_front'
    ])
  })

  it('should list only the projects that exist in the environment', async () => {
    const useCase = new GetProjectsUseCase(new LogRepositoryMock())

    const projects = await useCase.execute(ENVIRONMENT.HML)

    expect(projects.map((project) => project.projectId)).toEqual([
      'reservation'
    ])
  })
})
