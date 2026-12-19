import { expect, test } from 'vitest'
import { accountFrom } from './account'

test('no session means no account', () => {
  expect(accountFrom(null)).toBeNull()
})

test('reads the GitHub login and avatar', () => {
  const session = { user: { id: 'u1', user_metadata: { user_name: 'alice', avatar_url: 'https://a/x.png' } } }
  expect(accountFrom(session)).toEqual({ id: 'u1', login: 'alice', avatar: 'https://a/x.png' })
})

test('falls back to preferred_username, then to a generic name', () => {
  expect(accountFrom({ user: { id: 'u2', user_metadata: { preferred_username: 'bob' } } })?.login).toBe('bob')
  expect(accountFrom({ user: { id: 'u3' } })).toEqual({ id: 'u3', login: 'github', avatar: null })
})
