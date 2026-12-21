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

  constructor(status: number) {
    super(`API ${status}`)
    this.status = status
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
  if (!response.ok) throw new ApiError(response.status)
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
