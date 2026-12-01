export const TIME_RANGE_PRESETS = [
  { id: '15m', label: 'Últimos 15 min', ms: 15 * 60 * 1000 },
  { id: '1h', label: 'Última hora', ms: 60 * 60 * 1000 },
  { id: '6h', label: 'Últimas 6 horas', ms: 6 * 60 * 60 * 1000 },
  { id: '24h', label: 'Últimas 24 horas', ms: 24 * 60 * 60 * 1000 },
  { id: '7d', label: 'Últimos 7 dias', ms: 7 * 24 * 60 * 60 * 1000 }
] as const

export type TimeRangePresetId = (typeof TIME_RANGE_PRESETS)[number]['id']

export type TimeRangeFilter = {
  preset: TimeRangePresetId | 'custom'
  // valores de <input type="datetime-local"> (horário local), ex: 2026-12-01T10:30
  customStart: string
  customEnd: string
}

export const DEFAULT_TIME_RANGE: TimeRangeFilter = {
  preset: '15m',
  customStart: '',
  customEnd: ''
}

export type ResolvedTimeRange = { startTime: string; endTime: string }

/** Converte o filtro em datas ISO. Presets contam a partir de `now`; custom usa as datas digitadas. */
export function resolveTimeRange(
  filter: TimeRangeFilter,
  now: number = Date.now()
): ResolvedTimeRange | null {
  if (filter.preset === 'custom') {
    if (!filter.customStart) return null
    const start = new Date(filter.customStart).getTime()
    const end = filter.customEnd ? new Date(filter.customEnd).getTime() : now
    if (Number.isNaN(start) || Number.isNaN(end)) return null
    return {
      startTime: new Date(start).toISOString(),
      endTime: new Date(end).toISOString()
    }
  }

  const preset = TIME_RANGE_PRESETS.find((item) => item.id === filter.preset)
  if (!preset) return null
  return {
    startTime: new Date(now - preset.ms).toISOString(),
    endTime: new Date(now).toISOString()
  }
}
