import { createRemoteJWKSet, jwtVerify } from 'jose'
import type { JWTVerifyGetKey } from 'jose'

export type AuthUser = { id: string; login: string | null }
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
    const meta = (payload.user_metadata ?? {}) as Record<string, unknown>
    const login = [meta.user_name, meta.preferred_username].find((v) => typeof v === 'string' && v !== '')
    return { id: payload.sub, login: typeof login === 'string' ? login : null }
  }
}
