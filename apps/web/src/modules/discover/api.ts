const base = String(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Public address of our API. Without it the site works, just without Discover.
export const apiEnabled = base !== ''

export type Options = {
  seeking: string[]
  vibes: string[]
  levels: string[]
  availabilities: string[]
  suggestedTopics: string[]
  limits: { bio: number; offer: number; topics: number; topicLength: number }
}

export type GithubSnapshot = {
  publicRepos: number
  languages: { name: string; repos: number }[]
  pinned: { name: string; description: string; url: string; stars: number; language: string | null }[]
  syncedAt: string
}

export type Profile = {
  githubLogin: string
  avatar: string | null
  seeking: string[]
  vibe: string
  level: string
  availability: string
  topics: string[]
  bio: string
  offer: string
  visible: boolean
  github: GithubSnapshot | null
}

export type ProfileBody = {
  seeking: string[]
  vibe: string
  level: string
  availability: string
  topics: string[]
  bio: string
  offer: string
  visible: boolean
  acceptTerms?: true
}

// status 0: the server could not be reached
export class ApiError extends Error {
  status: number
  // What the server said about it, when it said something readable
  details: Record<string, unknown> | null

  constructor(status: number, details: Record<string, unknown> | null = null) {
    super(`API ${status}`)
    this.status = status
    this.details = details
  }
}

async function call<T>(path: string, token: string | null, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(base + path, {
      method: init.method ?? 'GET',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    })
  } catch {
    throw new ApiError(0)
  }
  if (!response.ok) throw new ApiError(response.status, await response.json().catch(() => null))
  return response.status === 204 ? (undefined as T) : response.json()
}

export const fetchOptions = () => call<Options>('/discover/options', null)

export async function fetchMine(token: string): Promise<Profile | null> {
  return (await call<{ profile: Profile | null }>('/discover/me', token)).profile
}

export async function saveMine(token: string, body: ProfileBody): Promise<Profile> {
  return (await call<{ profile: Profile }>('/discover/me', token, { method: 'PUT', body })).profile
}

export const leaveDirectory = (token: string) => call<void>('/discover/me', token, { method: 'DELETE' })

export type Reason =
  | { kind: 'goals'; pairs: { you: string; them: string }[] }
  | { kind: 'languages' | 'topics'; names: string[] }
  | { kind: 'availability' | 'level'; value: string }

// What someone is asking for, as shown in the directory
export type Card = Omit<Profile, 'visible'> & { compatibility: { score: number; reasons: Reason[] } | null }

// ranked: the list is ordered for you, which needs a signed-in person with a published request
export type DirectoryPage = { profiles: Card[]; page: number; hasMore: boolean; ranked: boolean }

export const fetchDirectory = (query: string, token: string | null) =>
  call<DirectoryPage>(`/discover/profiles?${query}`, token)

export const contactPerson = (token: string, login: string) =>
  call<{ url: string; remaining: number }>(`/discover/contacts/${encodeURIComponent(login)}`, token, { method: 'POST' })
