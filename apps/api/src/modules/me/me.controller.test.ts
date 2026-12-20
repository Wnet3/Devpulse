import { expect, test } from 'vitest'
import type { GithubIdentityService } from '../../auth'
import { MeController } from './me.controller'

const identities = (found: { githubId: string; login: string; avatar: string | null } | null) =>
  ({ find: async () => found }) as unknown as GithubIdentityService

test('me returns the id and the GitHub identity read from the database', async () => {
  const controller = new MeController(identities({ githubId: '1', login: 'alice', avatar: 'https://a/x.png' }))
  expect(await controller.me({ id: 'user-1' })).toEqual({ id: 'user-1', login: 'alice', avatar: 'https://a/x.png' })
})

test('me works without a GitHub identity', async () => {
  expect(await new MeController(identities(null)).me({ id: 'user-1' })).toEqual({ id: 'user-1', login: null, avatar: null })
})
