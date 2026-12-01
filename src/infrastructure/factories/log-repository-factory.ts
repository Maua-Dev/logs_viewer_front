import { LogRepositoryInterface } from '@/domain/interfaces/log-repository-interface'
import { environments } from '@/utils/env/enviroments'
import { LogRepositoryMock } from '../repositories/mock/log-repository-mock'
import { LogRepositoryHttp } from '../repositories/http/log-repository-http'
import { STAGE } from '@/utils/enums/stage'

export class LogRepositoryFactory {
  static create(stage: STAGE = environments.stage): LogRepositoryInterface {
    switch (stage) {
      case 'test':
        return new LogRepositoryMock()
      case 'prod':
        return new LogRepositoryHttp()
      case 'homolog':
        return new LogRepositoryHttp()
      case 'dev':
        return new LogRepositoryHttp()
      default:
        throw new Error(`No repository found for stage: ${stage}`)
    }
  }
}
