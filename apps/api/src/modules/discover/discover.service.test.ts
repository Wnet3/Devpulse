import { BadRequestException, ForbiddenException } from '@nestjs/common'
import { expect, test } from 'vitest'
import type { GithubIdentityService } from '../../auth'
import type { DatabaseService } from '../../database'
import { GithubError } from '../../github'
import type { GithubClient, GithubSnapshot } from '../../github'
import { DiscoverService, TERMS_VERSION } from './discover.service'
import type { ProfileView } from './profile'
import type { ProfilesRepository } from './profiles.repository'
import type { SnapshotsRepository } from './snapshots.repository'
import type { TelemetryService } from '../telemetry'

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
  github: null,
}
const snapshot: GithubSnapshot = { publicRepos: 3, languages: [{ name: 'Go', repos: 2 }], pinned: [] }
const withSnapshot: ProfileView = { ...view, github: { ...snapshot, syncedAt: '2026-12-20T10:00:00.000Z' } }

type Options = { existing?: ProfileView | null; identity?: boolean; syncedAt?: Date | null; github?: 'ok' | 'fail' }

function setup(options: Options = {}) {
  const calls: string[] = []
  const database = { transaction: async (run: (db: unknown) => unknown) => run({}) } as unknown as DatabaseService
  const profiles = {
    // After a snapshot is saved, the profile is read again and carries it
    findByUser: async () => (calls.includes('snapshot:save') ? withSnapshot : (options.existing ?? null)),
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
  const snapshots = {
    syncedAt: async () => options.syncedAt ?? null,
    save: async (_db: unknown, userId: string) => {
      calls.push('snapshot:save', `snapshot:user:${userId}`)
    },
  } as unknown as SnapshotsRepository
  const github = {
    snapshot: async (login: string) => {
      calls.push(`github:${login}`)
      if (options.github === 'fail') throw new GithubError('rate_limited')
      return snapshot
    },
  } as unknown as GithubClient
  const events: { name: string; props: unknown; userId: string | null }[] = []
  const telemetry = { record: (event: { name: string; props: unknown }, userId: string | null = null) => void events.push({ ...event, userId }) } as unknown as TelemetryService
  return { service: new DiscoverService(database, profiles, identities, snapshots, github, telemetry), calls, events }
}

test('joining needs the terms to be accepted', async () => {
  const { service, calls } = setup()
  await expect(service.save(user, input)).rejects.toBeInstanceOf(BadRequestException)
  expect(calls).toEqual([])
})

test('joining saves the profile with the GitHub name and records the acceptance', async () => {
  const { service, calls } = setup()
  await service.save(user, { ...input, acceptTerms: true })
  expect(calls.slice(0, 2)).toEqual(['upsert:user-1:alice', `accept:user-1:${TERMS_VERSION}`])
})

test('updating an existing profile does not ask again', async () => {
  const { service, calls } = setup({ existing: view, syncedAt: new Date() })
  await service.save(user, input)
  expect(calls).toEqual(['upsert:user-1:alice'])
})

test('joining takes a GitHub snapshot and returns the profile with it', async () => {
  const { service, calls } = setup()
  expect(await service.save(user, { ...input, acceptTerms: true })).toEqual(withSnapshot)
  expect(calls).toEqual(['upsert:user-1:alice', `accept:user-1:${TERMS_VERSION}`, 'github:alice', 'snapshot:save', 'snapshot:user:user-1'])
})

test('a snapshot older than a day is renewed', async () => {
  const { service, calls } = setup({ existing: view, syncedAt: new Date(Date.now() - 25 * 60 * 60 * 1000) })
  await service.save(user, input)
  expect(calls.includes('github:alice')).toEqual(true)
})

test('a recent snapshot is not renewed: GitHub is not called', async () => {
  const { service, calls } = setup({ existing: withSnapshot, syncedAt: new Date(Date.now() - 60 * 60 * 1000) })
  await service.save(user, input)
  expect(calls.includes('github:alice')).toEqual(false)
})

test('saving still works when GitHub fails', async () => {
  const { service, calls } = setup({ github: 'fail' })
  expect(await service.save(user, { ...input, acceptTerms: true })).toEqual(view)
  expect(calls.includes('snapshot:save')).toEqual(false)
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

test('saving a profile is measured, and a GitHub failure too', async () => {
  const { service, events } = setup({ github: 'fail' })
  await service.save(user, { ...input, acceptTerms: true })
  expect(events).toEqual([
    { name: 'profile_saved', props: { joined: true }, userId: 'user-1' },
    { name: 'github_error', props: { kind: 'rate_limited' }, userId: 'user-1' },
  ])
})
