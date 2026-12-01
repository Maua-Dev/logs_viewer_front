import { ObjectValues } from './object-values'

export const COMPONENT_KIND = {
  BACK: 'back',
  FRONT: 'front'
} as const

export type COMPONENT_KIND = ObjectValues<typeof COMPONENT_KIND>
