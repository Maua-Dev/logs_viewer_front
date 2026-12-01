import { expect, it, describe } from 'vitest'
import { DEFAULT_TIME_RANGE, resolveTimeRange } from '@/app/utils/time-range'

const NOW = Date.parse('2026-12-01T12:00:00Z')

describe('resolve time range', () => {
  it('should count presets back from now', () => {
    expect(resolveTimeRange(DEFAULT_TIME_RANGE, NOW)).toEqual({
      startTime: '2026-12-01T11:45:00.000Z',
      endTime: '2026-12-01T12:00:00.000Z'
    })
    expect(
      resolveTimeRange({ ...DEFAULT_TIME_RANGE, preset: '7d' }, NOW)?.startTime
    ).toBe('2026-11-24T12:00:00.000Z')
  })

  it('should use custom dates and default the end to now', () => {
    const range = resolveTimeRange(
      {
        preset: 'custom',
        customStart: '2026-12-01T10:00',
        customEnd: ''
      },
      NOW
    )

    expect(range?.startTime).toBe(new Date('2026-12-01T10:00').toISOString())
    expect(range?.endTime).toBe('2026-12-01T12:00:00.000Z')
  })

  it('should return null for custom without start or with invalid date', () => {
    expect(
      resolveTimeRange(
        { preset: 'custom', customStart: '', customEnd: '' },
        NOW
      )
    ).toBeNull()
    expect(
      resolveTimeRange(
        { preset: 'custom', customStart: 'abc', customEnd: '' },
        NOW
      )
    ).toBeNull()
  })
})
