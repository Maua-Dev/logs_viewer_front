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
import { api } from '../../http/api'

/* eslint-disable camelcase */
type ProjectDto = {
  project_id: string
  name: string
  components: { repo: string; kind: COMPONENT_KIND }[]
  lambdas_count: number
}

type LambdaLogGroupDto = {
  log_group_name: string
  function_name: string
  project_id: string
  component_repo: string | null
  component_kind: COMPONENT_KIND | null
  module: string
  stage: string | null
}

type LogEventDto = {
  event_id: string
  timestamp: number
  message: string
  log_stream_name: string
  level: LOG_LEVEL
  request_id: string | null
  log_group_name: string | null
}

type LogsResponseDto = {
  events: LogEventDto[]
  next_token: string | null
  truncated: boolean
}
/* eslint-enable camelcase */

export class LogRepositoryHttp implements LogRepositoryInterface {
  async getProjects(environment: ENVIRONMENT): Promise<Project[]> {
    const { data } = await api.get<{ projects: ProjectDto[] }>('projects', {
      params: { environment }
    })
    return data.projects.map(
      (project) =>
        new Project({
          projectId: project.project_id,
          name: project.name,
          components: project.components,
          lambdasCount: project.lambdas_count
        })
    )
  }

  async getProjectLambdas(
    projectId: string,
    environment: ENVIRONMENT
  ): Promise<LambdaLogGroup[]> {
    const { data } = await api.get<{ lambdas: LambdaLogGroupDto[] }>(
      `projects/${encodeURIComponent(projectId)}/lambdas`,
      { params: { environment } }
    )
    return data.lambdas.map(
      (item) =>
        new LambdaLogGroup({
          logGroupName: item.log_group_name,
          functionName: item.function_name,
          projectId: item.project_id,
          componentRepo: item.component_repo,
          componentKind: item.component_kind,
          module: item.module,
          stage: item.stage
        })
    )
  }

  async getLogs(params: GetLogsParams): Promise<LogsPage> {
    const { data } = await api.get<LogsResponseDto>('logs', {
      params: {
        environment: params.environment,
        /* eslint-disable camelcase */
        log_group_name: params.logGroupName,
        project_id: params.projectId,
        start_time: params.startTime,
        end_time: params.endTime,
        filter: params.filter,
        level: params.level,
        limit: params.limit,
        next_token: params.nextToken
        /* eslint-enable camelcase */
      }
    })

    return {
      events: data.events.map(
        (event) =>
          new LogEvent({
            eventId: event.event_id,
            timestamp: event.timestamp,
            message: event.message,
            logStreamName: event.log_stream_name,
            level: event.level,
            requestId: event.request_id,
            logGroupName: event.log_group_name
          })
      ),
      nextToken: data.next_token,
      truncated: data.truncated
    }
  }
}
