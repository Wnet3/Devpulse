import { expect, test } from 'vitest'
import { identityFrom } from './identity'

test('reads the GitHub login, id and avatar', () => {
  const row = { provider_id: '12345', identity_data: { user_name: 'alice', avatar_url: 'https://a/x.png' } }
  expect(identityFrom(row)).toEqual({ githubId: '12345', login: 'alice', avatar: 'https://a/x.png' })
})

test('falls back to preferred_username, and has no avatar when missing', () => {
  expect(identityFrom({ provider_id: '1', identity_data: { preferred_username: 'bob' } })).toEqual({
    githubId: '1',
    login: 'bob',
    avatar: null,
  })
})

test('no identity without a row or without a login', () => {
  expect(identityFrom(undefined)).toBeNull()
  expect(identityFrom({ provider_id: '1', identity_data: {} })).toBeNull()
  expect(identityFrom({ provider_id: '1', identity_data: null })).toBeNull()
})
