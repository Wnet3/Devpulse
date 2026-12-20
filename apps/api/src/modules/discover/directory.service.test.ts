import { expect, test } from 'vitest'
import type { DatabaseService } from '../../database'
import type { DirectoryQuery } from './directory.query'
import type { DirectoryRepository, DirectoryEntry } from './directory.repository'
import { DirectoryService, candidateCap, toPerson } from './directory.service'
import type { ProfileView } from './profile'
import type { ProfilesRepository } from './profiles.repository'

const profile = (login: string, extra: Partial<ProfileView> = {}): ProfileView => ({
  githubLogin: login,
  avatar: null,
  seeking: ['collaborator'],
  vibe: 'either',
  level: 'intermediate',
  availability: 'part_time',
  topics: [],
  bio: 'Hi',
  offer: '',
  visible: true,
  github: null,
  ...extra,
})
const entry = (login: string, day: number, extra: Partial<ProfileView> = {}): DirectoryEntry => ({
  profile: profile(login, extra),
  updatedAt: new Date(Date.UTC(2026, 11, day)),
})
const query = (extra: Partial<DirectoryQuery> = {}): DirectoryQuery => ({ page: 1, limit: 20, ...extra })

function setup(entries: DirectoryEntry[], mine: ProfileView | null = null) {
  const seen: { exclude: string | null | undefined; cap: number | undefined } = { exclude: undefined, cap: undefined }
  const service = new DirectoryService(
    {} as DatabaseService,
    { findByUser: async () => mine } as unknown as ProfilesRepository,
    {
      search: async (_db: unknown, _filters: unknown, exclude: string | null, cap: number) => {
        seen.exclude = exclude
        seen.cap = cap
        return entries
      },
    } as unknown as DirectoryRepository,
  )
  return { service, seen }
}

test('a visitor gets the newest profiles first, without scores, and without the visible flag', async () => {
  const { service, seen } = setup([entry('old', 1), entry('new', 5)])
  const page = await service.list(undefined, query())
  expect(page.profiles.map((card) => card.githubLogin)).toEqual(['new', 'old'])
  expect(page.ranked).toEqual(false)
  expect(page.profiles[0].compatibility).toEqual(null)
  expect('visible' in page.profiles[0]).toEqual(false)
  expect(seen).toEqual({ exclude: null, cap: candidateCap })
})

test('someone who has not joined yet gets no scores either, and is not excluded from anything', async () => {
  const { service, seen } = setup([entry('a', 1)], null)
  const page = await service.list({ id: 'user-1' }, query())
  expect(page.ranked).toEqual(false)
  expect(seen.exclude).toEqual('user-1')
})

test('a member gets the best match first, then the newest, then by login', async () => {
  const mine = profile('me', { seeking: ['mentor'], level: 'beginner', topics: ['ai'] })
  const entries = [
    entry('weak', 9, { seeking: ['project'], level: 'expert', availability: 'full_time' }),
    entry('b-tie', 3, { seeking: ['mentee'], level: 'beginner', topics: ['ai'] }),
    entry('a-tie', 3, { seeking: ['mentee'], level: 'beginner', topics: ['ai'] }),
    entry('best-but-older', 1, { seeking: ['mentee'], level: 'beginner', topics: ['ai'] }),
    entry('newer-tie', 4, { seeking: ['mentee'], level: 'beginner', topics: ['ai'] }),
  ]
  const page = await setup(entries, mine).service.list({ id: 'user-1' }, query())
  expect(page.ranked).toEqual(true)
  expect(page.profiles.map((card) => card.githubLogin)).toEqual(['newer-tie', 'a-tie', 'b-tie', 'best-but-older', 'weak'])
  expect(page.profiles[0].compatibility?.score).toEqual(page.profiles[3].compatibility?.score)
  expect((page.profiles[4].compatibility?.score ?? 0) < (page.profiles[3].compatibility?.score ?? 0)).toEqual(true)
})

test('pages cut the ranked list, and hasMore tells whether there is a next page', async () => {
  const entries = Array.from({ length: 5 }, (_, i) => entry(`p${i}`, i + 1))
  const { service } = setup(entries)
  const first = await service.list(undefined, query({ limit: 2 }))
  expect(first.profiles.map((card) => card.githubLogin)).toEqual(['p4', 'p3'])
  expect(first.hasMore).toEqual(true)
  const last = await service.list(undefined, query({ limit: 2, page: 3 }))
  expect(last.profiles.map((card) => card.githubLogin)).toEqual(['p0'])
  expect(last.hasMore).toEqual(false)
  const beyond = await service.list(undefined, query({ limit: 2, page: 9 }))
  expect(beyond.profiles).toEqual([])
  expect(beyond.hasMore).toEqual(false)
})

test('the languages of the GitHub snapshot feed the score', () => {
  const github = { publicRepos: 1, languages: [{ name: 'Go', repos: 1 }], pinned: [], syncedAt: '2026-12-20T00:00:00.000Z' }
  expect(toPerson(profile('a', { github })).languages).toEqual(['Go'])
  expect(toPerson(profile('b')).languages).toEqual([])
})
