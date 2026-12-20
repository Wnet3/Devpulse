export type GithubIdentity = { githubId: string; login: string; avatar: string | null }

type IdentityRow = { provider_id: string; identity_data: Record<string, unknown> | null }

// What GitHub told Supabase at sign-in. This is the trusted source of the user's GitHub name.
export function identityFrom(row: IdentityRow | undefined): GithubIdentity | null {
  if (!row) return null
  const data = row.identity_data ?? {}
  const login = [data.user_name, data.preferred_username].find((v) => typeof v === 'string' && v !== '')
  if (typeof login !== 'string') return null
  return { githubId: String(row.provider_id), login, avatar: typeof data.avatar_url === 'string' ? data.avatar_url : null }
}
