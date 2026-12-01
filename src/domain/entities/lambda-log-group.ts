import { COMPONENT_KIND } from '@/utils/enums/component-kind'

type LambdaLogGroupProps = {
  logGroupName: string
  functionName: string
  projectId: string
  componentRepo: string | null
  componentKind: COMPONENT_KIND | null
  module: string
  stage: string | null
}

export class LambdaLogGroup {
  readonly logGroupName: string
  readonly functionName: string
  readonly projectId: string
  readonly componentRepo: string | null
  readonly componentKind: COMPONENT_KIND | null
  readonly module: string
  readonly stage: string | null

  constructor(props: LambdaLogGroupProps) {
    this.logGroupName = props.logGroupName
    this.functionName = props.functionName
    this.projectId = props.projectId
    this.componentRepo = props.componentRepo
    this.componentKind = props.componentKind
    this.module = props.module
    this.stage = props.stage
  }
}
