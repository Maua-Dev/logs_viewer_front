import { expect, it, describe } from 'vitest'
import { LogRepositoryMock } from '@/infrastructure/repositories/mock/log-repository-mock'
import { GetProjectLambdasUseCase } from '@/application/usecase/get-project-lambdas-usecase'

describe('get project lambdas use case', () => {
  it('should return only the lambdas of the project', async () => {
    const useCase = new GetProjectLambdasUseCase(new LogRepositoryMock())

    const lambdas = await useCase.execute('reservation')

    expect(lambdas.map((item) => item.module)).toEqual([
      'create_booking',
      'get_all_bookings'
    ])
  })

  it('should require a project id', async () => {
    const useCase = new GetProjectLambdasUseCase(new LogRepositoryMock())

    await expect(useCase.execute('')).rejects.toThrow('projectId is required')
  })
})
