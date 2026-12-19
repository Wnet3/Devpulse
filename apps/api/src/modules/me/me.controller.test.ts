import { expect, test } from 'vitest'
import { MeController } from './me.controller'

test('me returns the user given by the guard', () => {
  expect(new MeController().me({ id: 'user-1', login: 'alice' })).toEqual({ id: 'user-1', login: 'alice' })
})
