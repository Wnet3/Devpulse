import { z } from 'zod'

// What the directory keeps about someone's GitHub activity. Only public data.
export type Language = { name: string; repos: number }
export type PinnedRepo = { name: string; description: string; url: string; stars: number; language: string | null }
export type GithubSnapshot = { publicRepos: number; languages: Language[]; pinned: PinnedRepo[] }

export const snapshotLimits = { languages: 6, pinned: 6, description: 200, name: 100 }

// Everything GitHub sends is checked: a name or a link is text we show to other people
const text = (max: number) => z.string().trim().min(1).max(max)
const language = z.object({ name: text(snapshotLimits.name) }).nullable()

const repoNode = z.object({ primaryLanguage: language.optional() })
const pinnedNode = z.object({
  name: text(snapshotLimits.name),
  description: z.string().nullable().optional(),
  url: z.string().max(300).startsWith('https://github.com/'),
  stargazerCount: z.number().int().min(0),
  primaryLanguage: language.optional(),
})

const response = z.object({
  data: z
    .object({
      user: z
        .object({
          repositories: z.object({ totalCount: z.number().int().min(0), nodes: z.array(z.unknown()) }),
          pinnedItems: z.object({ nodes: z.array(z.unknown()) }),
        })
        .nullable(),
    })
    .nullable()
    .optional(),
  errors: z.array(z.object({ type: z.string().optional() }).passthrough()).optional(),
})

export type SnapshotResult = { kind: 'ok'; snapshot: GithubSnapshot } | { kind: 'not_found' } | { kind: 'invalid' }

function shorten(value: string, max: number) {
  return value.length <= max ? value : value.slice(0, max - 1).trimEnd() + '…'
}

// Turns the GraphQL answer into a snapshot. A broken pinned repo is skipped, not fatal.
export function snapshotFrom(body: unknown): SnapshotResult {
  const parsed = response.safeParse(body)
  if (!parsed.success) return { kind: 'invalid' }
  const { data, errors } = parsed.data

  const user = data?.user
  if (!user) {
    return errors?.some((error) => error.type === 'NOT_FOUND') ? { kind: 'not_found' } : { kind: 'invalid' }
  }

  const counts = new Map<string, number>()
  for (const node of user.repositories.nodes) {
    const repo = repoNode.safeParse(node)
    const name = repo.success ? repo.data.primaryLanguage?.name : undefined
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  const languages = [...counts]
    .map(([name, repos]) => ({ name, repos }))
    .sort((a, b) => b.repos - a.repos || a.name.localeCompare(b.name))
    .slice(0, snapshotLimits.languages)

  const pinned: PinnedRepo[] = []
  for (const node of user.pinnedItems.nodes) {
    const repo = pinnedNode.safeParse(node)
    if (!repo.success || pinned.length >= snapshotLimits.pinned) continue
    pinned.push({
      name: repo.data.name,
      description: shorten((repo.data.description ?? '').trim(), snapshotLimits.description),
      url: repo.data.url,
      stars: repo.data.stargazerCount,
      language: repo.data.primaryLanguage?.name ?? null,
    })
  }

  return { kind: 'ok', snapshot: { publicRepos: user.repositories.totalCount, languages, pinned } }
}
