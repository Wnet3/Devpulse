import { expect, test } from 'vitest'
import { toView } from './profiles.repository'

test('rows become the shape the API returns', () => {
  expect(
    toView({
      github_login: 'alice',
      avatar_url: null,
      seeking: ['mentor'],
      vibe: 'fun',
      level: 'expert',
      availability: 'full_time',
      topics: ['go'],
      bio: 'Hi',
      offer: 'Go',
      visible: false,
    }),
  ).toEqual({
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
  })
})
