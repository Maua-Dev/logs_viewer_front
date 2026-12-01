import { expect, it, describe } from 'vitest'
import { LogRepositoryMock } from '@/infrastructure/repositories/mock/log-repository-mock'
import { GetLogsUseCase } from '@/application/usecase/get-logs-usecase'
import { LOG_LEVEL } from '@/utils/enums/log-level'
import { ENVIRONMENT } from '@/utils/enums/environment'

const ENV = ENVIRONMENT.PRD
const GROUP = '/aws/lambda/create_booking-ReservationStackApi-dev'

describe('get logs use case', () => {
  const useCase = new GetLogsUseCase(new LogRepositoryMock())

  it('should return the events of a log group', async () => {
    const page = await useCase.execute({
      environment: ENV,
      logGroupName: GROUP
    })

    expect(page.events).toHaveLength(7)
    expect(page.nextToken).toBeNull()
  })

  it('should filter by level', async () => {
    const page = await useCase.execute({
      environment: ENV,
      logGroupName: GROUP,
      level: LOG_LEVEL.ERROR
    })

    expect(page.events).toHaveLength(1)
    expect(page.events[0].message).toContain('Court not found')
  })

  it('should filter by text, ignoring surrounding spaces and case', async () => {
    const page = await useCase.execute({
      environment: ENV,
      logGroupName: GROUP,
      filter: '  COURT NOT FOUND '
    })

    expect(page.events).toHaveLength(1)
  })

  it('should paginate with next token', async () => {
    const first = await useCase.execute({
      environment: ENV,
      logGroupName: GROUP,
      limit: 3
    })
    const second = await useCase.execute({
      environment: ENV,
      logGroupName: GROUP,
      limit: 3,
      nextToken: first.nextToken as string
    })

    expect(first.events).toHaveLength(3)
    expect(first.nextToken).toBe('3')
    expect(second.events).toHaveLength(3)
    expect(second.events[0].eventId).not.toBe(first.events[0].eventId)
  })

  it('should require a log group or a project', async () => {
    await expect(useCase.execute({ environment: ENV })).rejects.toThrow(
      'logGroupName or projectId is required'
    )
  })

  it('should reject an inverted time range', async () => {
    await expect(
      useCase.execute({
        environment: ENV,
        logGroupName: GROUP,
        startTime: '2026-12-01T12:00:00Z',
        endTime: '2026-12-01T10:00:00Z'
      })
    ).rejects.toThrow('startTime must be before endTime')
  })
})
