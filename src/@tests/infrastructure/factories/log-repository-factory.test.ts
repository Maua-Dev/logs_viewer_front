import { expect, it, describe } from 'vitest'
import { LogRepositoryFactory } from '@/infrastructure/factories/log-repository-factory'
import { LogRepositoryMock } from '@/infrastructure/repositories/mock/log-repository-mock'
import { LogRepositoryHttp } from '@/infrastructure/repositories/http/log-repository-http'
import { STAGE } from '@/utils/enums/stage'

describe('log repository factory', () => {
  it('should create the mock repository on test', () => {
    expect(LogRepositoryFactory.create(STAGE.TEST)).toBeInstanceOf(
      LogRepositoryMock
    )
  })

  it.each([STAGE.DEV, STAGE.HOMOLOG, STAGE.PROD])(
    'should create the http repository on %s',
    (stage) => {
      expect(LogRepositoryFactory.create(stage)).toBeInstanceOf(
        LogRepositoryHttp
      )
    }
  )

  it('should throw for an unknown stage', () => {
    expect(() => LogRepositoryFactory.create('nope' as STAGE)).toThrow(
      'No repository found for stage: nope'
    )
  })
})
