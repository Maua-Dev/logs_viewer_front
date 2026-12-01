import { COMPONENT_KIND } from '@/utils/enums/component-kind'

export type ProjectComponent = {
  repo: string
  kind: COMPONENT_KIND
}

type ProjectProps = {
  projectId: string
  name: string
  components: ProjectComponent[]
  lambdasCount: number
}

export class Project {
  readonly projectId: string
  readonly name: string
  readonly components: ProjectComponent[]
  readonly lambdasCount: number

  constructor({ projectId, name, components, lambdasCount }: ProjectProps) {
    this.projectId = projectId
    this.name = name
    this.components = components
    this.lambdasCount = lambdasCount
  }
}
