import { expect, it, describe } from 'vitest'
import { LogRepositoryMock } from '@/infrastructure/repositories/mock/log-repository-mock'
import { GetProjectLambdasUseCase } from '@/application/usecase/get-project-lambdas-usecase'

import { ENVIRONMENT } from '@/utils/enums/environment'

describe('get project lambdas use case', () => {
  it('should return only the lambdas of the project', async () => {
    const useCase = new GetProjectLambdasUseCase(new LogRepositoryMock())

    const lambdas = await useCase.execute('reservation', ENVIRONMENT.PRD)

    expect(lambdas.map((item) => item.module)).toEqual([
      'create_booking',
      'get_all_bookings'
    ])
  })

  it('should require a project id', async () => {
    const useCase = new GetProjectLambdasUseCase(new LogRepositoryMock())

    await expect(useCase.execute('', ENVIRONMENT.PRD)).rejects.toThrow(
      'projectId is required'
    )
  })

  it('should return only the lambdas that exist in the environment', async () => {
    const useCase = new GetProjectLambdasUseCase(new LogRepositoryMock())

    const lambdas = await useCase.execute('reservation', ENVIRONMENT.HML)

    expect(lambdas.map((item) => item.module)).toEqual(['get_all_bookings'])
  })
})
