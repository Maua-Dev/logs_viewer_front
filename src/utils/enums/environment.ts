import { ObjectValues } from './object-values'

// conta AWS de onde os logs são lidos (a API roda em PRD e lê as três)
export const ENVIRONMENT = {
  DEV: 'DEV',
  HML: 'HML',
  PRD: 'PRD'
} as const

export type ENVIRONMENT = ObjectValues<typeof ENVIRONMENT>
