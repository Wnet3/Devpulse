import { ServiceUnavailableException } from '@nestjs/common'
import { expect, test } from 'vitest'
import type { DatabaseService } from '../../database'
import { HealthController } from './health.controller'

const database = (ping: () => Promise<void>) => ({ ping }) as unknown as DatabaseService

test('health answers ok', () => {
  expect(new HealthController(database(async () => {})).check()).toEqual({ status: 'ok' })
})

test('ready answers ok when the database answers', async () => {
  const controller = new HealthController(database(async () => {}))
  expect(await controller.ready()).toEqual({ status: 'ok', database: 'up' })
})

test('ready answers 503 when the database is down', async () => {
  const controller = new HealthController(
    database(async () => {
      throw new Error('connection refused')
    }),
  )
  await expect(controller.ready()).rejects.toBeInstanceOf(ServiceUnavailableException)
})
