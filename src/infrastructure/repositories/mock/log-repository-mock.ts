import { LambdaLogGroup } from '@/domain/entities/lambda-log-group'
import { LogEvent } from '@/domain/entities/log-event'
import { Project } from '@/domain/entities/project'
import {
  GetLogsParams,
  LogRepositoryInterface,
  LogsPage
} from '@/domain/interfaces/log-repository-interface'
import { COMPONENT_KIND } from '@/utils/enums/component-kind'
import { LOG_LEVEL } from '@/utils/enums/log-level'
import { ENVIRONMENT } from '@/utils/enums/environment'

const RESERVATION_API = '/aws/lambda/create_booking-ReservationStackApi-dev'
const RESERVATION_ALL = '/aws/lambda/get_all_bookings-ReservationStackApi-dev'

export class LogRepositoryMock implements LogRepositoryInterface {
  public projects: Project[] = [
    new Project({
      projectId: 'reservation',
      name: 'Reservation',
      components: [
        { repo: 'reservation_api', kind: COMPONENT_KIND.BACK },
        { repo: 'reservation_front', kind: COMPONENT_KIND.FRONT }
      ],
      lambdasCount: 2
    }),
    new Project({
      projectId: 'aero',
      name: 'Aero',
      components: [{ repo: 'aero_mss', kind: COMPONENT_KIND.BACK }],
      lambdasCount: 1
    })
  ]

  public lambdas: LambdaLogGroup[] = [
    new LambdaLogGroup({
      logGroupName: RESERVATION_API,
      functionName: 'create_booking-ReservationStackApi-dev',
      projectId: 'reservation',
      componentRepo: 'reservation_api',
      componentKind: COMPONENT_KIND.BACK,
      module: 'create_booking',
      stage: 'dev'
    }),
    new LambdaLogGroup({
      logGroupName: RESERVATION_ALL,
      functionName: 'get_all_bookings-ReservationStackApi-dev',
      projectId: 'reservation',
      componentRepo: 'reservation_api',
      componentKind: COMPONENT_KIND.BACK,
      module: 'get_all_bookings',
      stage: 'dev'
    }),
    new LambdaLogGroup({
      logGroupName:
        '/aws/lambda/AeroMssStackdev-AeroMssLambdasCreateCmSimulation02-vcQuOMn3T53i',
      functionName:
        'AeroMssStackdev-AeroMssLambdasCreateCmSimulation02-vcQuOMn3T53i',
      projectId: 'aero',
      componentRepo: 'aero_mss',
      componentKind: COMPONENT_KIND.BACK,
      module: 'create_cm_simulation',
      stage: 'dev'
    })
  ]

  public events: LogEvent[] = this.buildEvents()

  private buildEvents(): LogEvent[] {
    const base = Date.now() - 10 * 60 * 1000
    const request = '6f1d6c0e-1b7a-4c53-9a58-2d8f1a0e9b11'
    const failed = '0a9c3b52-7e41-4d0b-8c2e-55d1f3a7c204'
    const rows: [number, LOG_LEVEL, string, string][] = [
      [
        0,
        LOG_LEVEL.PLATFORM,
        `START RequestId: ${request} Version: $LATEST`,
        request
      ],
      [100, LOG_LEVEL.INFO, 'In Controller', request],
      [
        200,
        LOG_LEVEL.WARNING,
        `[WARNING]\t${request}\tCourt is almost full`,
        request
      ],
      [300, LOG_LEVEL.PLATFORM, `END RequestId: ${request}`, request],
      [
        60_000,
        LOG_LEVEL.PLATFORM,
        `START RequestId: ${failed} Version: $LATEST`,
        failed
      ],
      [60_050, LOG_LEVEL.ERROR, `[ERROR]\t${failed}\tCourt not found`, failed],
      [60_100, LOG_LEVEL.PLATFORM, `END RequestId: ${failed}`, failed]
    ]
    return rows.map(
      ([offset, level, message, requestId], index) =>
        new LogEvent({
          eventId: `event-${index}`,
          timestamp: base + offset,
          message,
          logStreamName: '2026/12/01/[$LATEST]abcdef0123456789',
          level,
          requestId,
          logGroupName: RESERVATION_API
        })
    )
  }

  // no mock, HML só tem a Lambda get_all_bookings do Reservation
  async getProjects(environment: ENVIRONMENT): Promise<Project[]> {
    if (environment === ENVIRONMENT.HML) {
      return this.projects
        .filter((project) => project.projectId === 'reservation')
        .map((project) => new Project({ ...project, lambdasCount: 1 }))
    }
    return this.projects
  }

  async getProjectLambdas(
    projectId: string,
    environment: ENVIRONMENT
  ): Promise<LambdaLogGroup[]> {
    return this.lambdas.filter(
      (item) =>
        item.projectId === projectId &&
        (environment !== ENVIRONMENT.HML || item.module === 'get_all_bookings')
    )
  }

  async getLogs(params: GetLogsParams): Promise<LogsPage> {
    const start = params.startTime ? new Date(params.startTime).getTime() : 0
    const end = params.endTime ? new Date(params.endTime).getTime() : Infinity
    const filter = params.filter?.toLowerCase()

    const matching = this.events.filter(
      (event) =>
        event.timestamp >= start &&
        event.timestamp <= end &&
        (!params.level || event.level === params.level) &&
        (!filter || event.message.toLowerCase().includes(filter))
    )

    const limit = params.limit ?? 100
    const offset = params.nextToken ? Number(params.nextToken) : 0
    const events = matching.slice(offset, offset + limit)
    const following = offset + limit

    return {
      events,
      nextToken: following < matching.length ? String(following) : null,
      truncated: false
    }
  }
}
