import { expect, test } from 'vitest'
import { toView } from './profiles.repository'

const row = {
  github_login: 'alice',
  avatar_url: null,
  seeking: ['mentor' as const],
  vibe: 'fun' as const,
  level: 'expert' as const,
  availability: 'full_time' as const,
  topics: ['go'],
  bio: 'Hi',
  offer: 'Go',
  visible: false,
  public_repos: null,
  languages: null,
  pinned: null,
  synced_at: null,
}

test('rows become the shape the API returns, without a snapshot yet', () => {
  expect(toView(row)).toEqual({
    githubLogin: 'alice',
    avatar: null,
    seeking: ['mentor'],
    vibe: 'fun',
    level: 'expert',
    availability: 'full_time',
    topics: ['go'],
    bio: 'Hi',
    offer: 'Go',
    visible: false,
    github: null,
  })
})

test('the GitHub snapshot comes with the profile when there is one', () => {
  const pinned = [{ name: 'tool', description: 'A tool', url: 'https://github.com/alice/tool', stars: 2, language: 'Go' }]
  const view = toView({ ...row, public_repos: 12, languages: [{ name: 'Go', repos: 5 }], pinned, synced_at: new Date('2026-12-20T10:00:00Z') })
  expect(view.github).toEqual({ publicRepos: 12, languages: [{ name: 'Go', repos: 5 }], pinned, syncedAt: '2026-12-20T10:00:00.000Z' })
})
