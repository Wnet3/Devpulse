import { snapshotFrom } from './snapshot'
import type { GithubSnapshot } from './snapshot'

// Why a request failed, without any detail that could contain the token
export class GithubError extends Error {
  constructor(readonly kind: 'not_found' | 'rate_limited' | 'unavailable') {
    super(`GitHub: ${kind}`)
  }
}

export type Fetcher = typeof fetch

const endpoint = 'https://api.github.com/graphql'

// Public repositories owned by the person (forks left out), and what they pinned
const query = `
  query Snapshot($login: String!) {
    user(login: $login) {
      repositories(first: 100, ownerAffiliations: [OWNER], isFork: false, privacy: PUBLIC, orderBy: { field: PUSHED_AT, direction: DESC }) {
        totalCount
        nodes { primaryLanguage { name } }
      }
      pinnedItems(first: 6, types: [REPOSITORY]) {
        nodes { ... on Repository { name description url stargazerCount primaryLanguage { name } } }
      }
    }
  }
`

// The only place of the API that talks to GitHub. One request, with a time limit.
export async function requestSnapshot(login: string, token: string, fetcher: Fetcher = fetch): Promise<GithubSnapshot> {
  let response: Response
  try {
    response = await fetcher(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'devpulse-api' },
      body: JSON.stringify({ query, variables: { login } }),
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new GithubError('unavailable')
  }

  if (response.status === 403 || response.status === 429) throw new GithubError('rate_limited')
  if (!response.ok) throw new GithubError('unavailable')

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new GithubError('unavailable')
  }

  const result = snapshotFrom(body)
  if (result.kind === 'not_found') throw new GithubError('not_found')
  if (result.kind === 'invalid') throw new GithubError('unavailable')
  return result.snapshot
}
