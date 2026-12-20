import { BadRequestException, ForbiddenException } from '@nestjs/common'
import { expect, test } from 'vitest'
import type { GithubIdentityService } from '../../auth'
import type { DatabaseService } from '../../database'
import { DiscoverService, TERMS_VERSION } from './discover.service'
import type { ProfileView } from './profile'
import type { ProfilesRepository } from './profiles.repository'

const user = { id: 'user-1' }
const input = {
  seeking: ['collaborator' as const],
  vibe: 'either' as const,
  level: 'intermediate' as const,
  availability: 'part_time' as const,
  topics: ['react'],
  bio: 'Hi',
  offer: '',
  visible: true,
}
const view: ProfileView = {
  githubLogin: 'alice',
  avatar: null,
  seeking: ['collaborator'],
  vibe: 'either',
  level: 'intermediate',
  availability: 'part_time',
  topics: ['react'],
  bio: 'Hi',
  offer: '',
  visible: true,
}

function setup(options: { existing?: ProfileView | null; identity?: boolean } = {}) {
  const calls: string[] = []
  const database = { transaction: async (run: (db: unknown) => unknown) => run({}) } as unknown as DatabaseService
  const profiles = {
    findByUser: async () => options.existing ?? null,
    upsert: async (_db: unknown, userId: string, identity: { login: string }) => {
      calls.push(`upsert:${userId}:${identity.login}`)
      return view
    },
    recordAcceptance: async (_db: unknown, userId: string, version: string) => {
      calls.push(`accept:${userId}:${version}`)
    },
    remove: async (_db: unknown, userId: string) => {
      calls.push(`remove:${userId}`)
    },
  } as unknown as ProfilesRepository
  const identities = {
    find: async () => (options.identity === false ? null : { githubId: '1', login: 'alice', avatar: null }),
  } as unknown as GithubIdentityService
  return { service: new DiscoverService(database, profiles, identities), calls }
}

test('joining needs the terms to be accepted', async () => {
  const { service, calls } = setup()
  await expect(service.save(user, input)).rejects.toBeInstanceOf(BadRequestException)
  expect(calls).toEqual([])
})

test('joining saves the profile with the GitHub name and records the acceptance', async () => {
  const { service, calls } = setup()
  expect(await service.save(user, { ...input, acceptTerms: true })).toEqual(view)
  expect(calls).toEqual(['upsert:user-1:alice', `accept:user-1:${TERMS_VERSION}`])
})

test('updating an existing profile does not ask again', async () => {
  const { service, calls } = setup({ existing: view })
  await service.save(user, input)
  expect(calls).toEqual(['upsert:user-1:alice'])
})

test('a user without a GitHub identity cannot join', async () => {
  const { service } = setup({ identity: false })
  await expect(service.save(user, { ...input, acceptTerms: true })).rejects.toBeInstanceOf(ForbiddenException)
})

test('leaving removes the profile', async () => {
  const { service, calls } = setup()
  await service.leave(user)
  expect(calls).toEqual(['remove:user-1'])
})
