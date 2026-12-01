import { LambdaLogGroup } from '../entities/lambda-log-group'
import { LogEvent } from '../entities/log-event'
import { Project } from '../entities/project'
import { LOG_LEVEL } from '@/utils/enums/log-level'

export type GetLogsParams = {
  // uma Lambda específica...
  logGroupName?: string
  // ...ou todas as Lambdas de um projeto
  projectId?: string
  startTime?: string // ISO 8601
  endTime?: string // ISO 8601
  filter?: string
  level?: LOG_LEVEL
  limit?: number
  nextToken?: string
}

export type LogsPage = {
  events: LogEvent[]
  nextToken: string | null
  truncated: boolean
}

export interface LogRepositoryInterface {
  getProjects(): Promise<Project[]>
  getProjectLambdas(projectId: string): Promise<LambdaLogGroup[]>
  getLogs(params: GetLogsParams): Promise<LogsPage>
}
