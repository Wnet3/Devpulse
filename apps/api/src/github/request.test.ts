import { expect, test } from 'vitest'
import { GithubError, requestSnapshot } from './request'

const ok = { data: { user: { repositories: { totalCount: 2, nodes: [{ primaryLanguage: { name: 'Go' } }] }, pinnedItems: { nodes: [] } } } }

const reply = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch

async function kindOf(promise: Promise<unknown>) {
  try {
    await promise
  } catch (error) {
    return error instanceof GithubError ? error.kind : 'other'
  }
  return 'no error'
}

test('sends one authenticated GraphQL request and returns the snapshot', async () => {
  let seen: { url: string; init: RequestInit } | undefined
  const fetcher = (async (url: string, init: RequestInit) => {
    seen = { url, init }
    return new Response(JSON.stringify(ok))
  }) as unknown as typeof fetch

  expect(await requestSnapshot('alice', 'the-token', fetcher)).toEqual({ publicRepos: 2, languages: [{ name: 'Go', repos: 1 }], pinned: [] })
  expect(seen?.url).toEqual('https://api.github.com/graphql')
  expect(seen?.init.method).toEqual('POST')
  expect((seen?.init.headers as Record<string, string>).Authorization).toEqual('Bearer the-token')
  expect(JSON.parse(String(seen?.init.body)).variables).toEqual({ login: 'alice' })
})

test('maps failures to a kind, whatever GitHub says', async () => {
  expect(await kindOf(requestSnapshot('a', 't', reply({}, 403)))).toEqual('rate_limited')
  expect(await kindOf(requestSnapshot('a', 't', reply({}, 429)))).toEqual('rate_limited')
  expect(await kindOf(requestSnapshot('a', 't', reply({}, 401)))).toEqual('unavailable')
  expect(await kindOf(requestSnapshot('a', 't', reply({}, 502)))).toEqual('unavailable')
  expect(await kindOf(requestSnapshot('a', 't', reply({ data: { user: null }, errors: [{ type: 'NOT_FOUND' }] })))).toEqual('not_found')
  expect(await kindOf(requestSnapshot('a', 't', reply({ unexpected: true })))).toEqual('unavailable')
})

test('a network error or a body that is not JSON is unavailable, and never shows the token', async () => {
  const broken = (async () => {
    throw new Error('connect failed with Bearer the-token')
  }) as unknown as typeof fetch
  const notJson = (async () => new Response('<html>')) as unknown as typeof fetch
  expect(await kindOf(requestSnapshot('a', 'the-token', broken))).toEqual('unavailable')
  expect(await kindOf(requestSnapshot('a', 'the-token', notJson))).toEqual('unavailable')
  try {
    await requestSnapshot('a', 'the-token', broken)
  } catch (error) {
    expect(String(error).includes('the-token')).toEqual(false)
  }
})
