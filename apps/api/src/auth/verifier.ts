import { createRemoteJWKSet, jwtVerify } from 'jose'
import type { JWTVerifyGetKey } from 'jose'

// The token proves who the user is (id) and nothing else: its user_metadata can be edited by the user,
// so the GitHub identity is read from the database instead (see identity.service.ts)
export type AuthUser = { id: string }
export type TokenVerifier = (token: string) => Promise<AuthUser>

// Checks a Supabase access token with the public keys of the project (nothing secret is stored here).
// Only asymmetric algorithms are accepted, so a forged token signed with "none" or a shared secret fails.
export function createVerifier(supabaseUrl: string, keys?: JWTVerifyGetKey): TokenVerifier {
  const issuer = `${supabaseUrl}/auth/v1`
  const getKey = keys ?? createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`))

  return async (token) => {
    const { payload } = await jwtVerify(token, getKey, {
      issuer,
      audience: 'authenticated',
      algorithms: ['ES256', 'RS256'],
    })
    if (typeof payload.sub !== 'string' || payload.role !== 'authenticated') throw new Error('Not a user token')
    return { id: payload.sub }
  }
}
