import { ObjectValues } from './object-values'

export const LOG_LEVEL = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  PLATFORM: 'PLATFORM'
} as const

export type LOG_LEVEL = ObjectValues<typeof LOG_LEVEL>
