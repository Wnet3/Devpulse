export type Account = { id: string; login: string; avatar: string | null }

type SessionLike = { user: { id: string; user_metadata?: Record<string, unknown> } } | null

// The GitHub identity Supabase keeps in the session of a GitHub sign-in
export function accountFrom(session: SessionLike): Account | null {
  if (!session) return null
  const meta = session.user.user_metadata ?? {}
  const login = [meta.user_name, meta.preferred_username].find((v) => typeof v === 'string' && v !== '')
  return {
    id: session.user.id,
    login: typeof login === 'string' ? login : 'github',
    avatar: typeof meta.avatar_url === 'string' ? meta.avatar_url : null,
  }
}
