import { LOG_LEVEL } from '@/utils/enums/log-level'

type LogEventProps = {
  eventId: string
  timestamp: number
  message: string
  logStreamName: string
  level: LOG_LEVEL
  requestId: string | null
  logGroupName: string | null
}

export class LogEvent {
  readonly eventId: string
  readonly timestamp: number
  readonly message: string
  readonly logStreamName: string
  readonly level: LOG_LEVEL
  readonly requestId: string | null
  readonly logGroupName: string | null

  constructor(props: LogEventProps) {
    this.eventId = props.eventId
    this.timestamp = props.timestamp
    this.message = props.message
    this.logStreamName = props.logStreamName
    this.level = props.level
    this.requestId = props.requestId
    this.logGroupName = props.logGroupName
  }
}
