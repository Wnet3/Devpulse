import { expect, test } from 'vitest'
import { HealthController } from './health.controller'

test('health answers ok', () => {
  expect(new HealthController().check()).toEqual({ status: 'ok' })
})
