import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from 'jose'
import type { KeyLike } from 'jose'
import { expect, test } from 'vitest'
import { createVerifier } from './verifier'

const url = 'https://project.supabase.co'
const claims = { role: 'authenticated', user_metadata: { user_name: 'alice' } }

async function setup() {
  const { publicKey, privateKey } = await generateKeyPair('ES256')
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'ES256', use: 'sig' }] })
  const sign = (over: { iss?: string; aud?: string; exp?: string; sub?: string | null; claims?: object; key?: KeyLike } = {}) => {
    let jwt = new SignJWT({ ...claims, ...over.claims })
      .setProtectedHeader({ alg: 'ES256', kid: 'k1' })
      .setIssuer(over.iss ?? `${url}/auth/v1`)
      .setAudience(over.aud ?? 'authenticated')
      .setExpirationTime(over.exp ?? '1h')
    if (over.sub !== null) jwt = jwt.setSubject(over.sub ?? 'user-1')
    return jwt.sign(over.key ?? privateKey)
  }
  return { verify: createVerifier(url, keys), sign }
}

test('accepts a valid token and reads the GitHub login', async () => {
  const { verify, sign } = await setup()
  expect(await verify(await sign())).toEqual({ id: 'user-1', login: 'alice' })
})

test('login is null when the token carries none', async () => {
  const { verify, sign } = await setup()
  expect(await verify(await sign({ claims: { user_metadata: {} } }))).toEqual({ id: 'user-1', login: null })
})

test('rejects a token from another issuer, another audience, or expired', async () => {
  const { verify, sign } = await setup()
  await expect(verify(await sign({ iss: 'https://evil.example/auth/v1' }))).rejects.toThrow()
  await expect(verify(await sign({ aud: 'other' }))).rejects.toThrow()
  await expect(verify(await sign({ exp: '-1h' }))).rejects.toThrow()
})

test('rejects a token signed with another key', async () => {
  const { verify, sign } = await setup()
  const other = await generateKeyPair('ES256')
  await expect(verify(await sign({ key: other.privateKey }))).rejects.toThrow()
})

test('rejects a token without subject or without the user role', async () => {
  const { verify, sign } = await setup()
  await expect(verify(await sign({ sub: null }))).rejects.toThrow()
  await expect(verify(await sign({ claims: { role: 'anon' } }))).rejects.toThrow()
})

test('rejects shared-secret and unsigned tokens', async () => {
  const { verify } = await setup()
  const secret = new TextEncoder().encode('a-shared-secret-of-at-least-32-bytes!!')
  const hs = await new SignJWT({ ...claims })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(`${url}/auth/v1`)
    .setAudience('authenticated')
    .setSubject('user-1')
    .setExpirationTime('1h')
    .sign(secret)
  await expect(verify(hs)).rejects.toThrow()
  const header = Buffer.from('{"alg":"none"}').toString('base64url')
  const body = Buffer.from(JSON.stringify({ ...claims, sub: 'user-1', iss: `${url}/auth/v1`, aud: 'authenticated' })).toString('base64url')
  await expect(verify(`${header}.${body}.`)).rejects.toThrow()
})
