type Item = {
  name: string
  description: string | null
  language: string | null
  topics?: string[]
  pushed_at: string | null
  stargazers_count: number
  fork: boolean
  owner: { login: string; avatar_url: string; type: string }
}

async function github<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { 'User-Agent': 'devpulse' }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  const res = await fetch(`https://api.github.com${path}`, { headers })
  if (!res.ok) throw new Error(`GitHub ${res.status}`)
  return (await res.json()) as T
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const user = params.get('user') ?? ''
  const languages = params.getAll('lang').slice(0, 2)
  const topics = params.getAll('topic').slice(0, 2)
  const words = params.getAll('word').slice(0, 2 - topics.length)
  const valid =
    /^[a-z\d-]{1,39}$/i.test(user) &&
    languages.every((l) => /^[A-Za-z0-9+#. -]{1,30}$/.test(l)) &&
    topics.every((t) => /^[a-z0-9-]{1,50}$/.test(t)) &&
    words.every((w) => /^\p{L}{3,30}$/u.test(w))
  if (!valid || languages.length + topics.length + words.length === 0)
    return Response.json({ error: 'Invalid request' }, { status: 400 })

  const since = new Date(Date.now() - 180 * 86_400_000).toISOString().slice(0, 10)
  const recent = `stars:5..500 pushed:>${since}`
  const queries = [
    ...topics.map((t) => `topic:${t} stars:2..2000`),
    ...words.map((w) => `${w} in:name,description stars:2..2000`),
  ]
  if (queries.length === 0) queries.push(...languages.map((l) => `language:"${l}" ${recent}`))
  else if (languages.length)
    queries.push(`${languages.map((l) => `language:"${l}"`).join(' ')} ${recent}`)

  try {
    // 1. Candidates: owners of the repositories found
    const found = await Promise.all(
      queries.map((q) =>
        github<{ items: Item[] }>(`/search/repositories?q=${encodeURIComponent(q)}&per_page=50`),
      ),
    )
    const owners = new Map<string, { login: string; avatar: string; hits: number }>()
    for (const { owner } of found.flatMap((r) => r.items)) {
      if (owner.type !== 'User' || owner.login.toLowerCase() === user.toLowerCase()) continue
      const item = owners.get(owner.login) ?? { login: owner.login, avatar: owner.avatar_url, hits: 0 }
      item.hits++
      owners.set(owner.login, item)
    }
    const best = [...owners.values()].sort((a, b) => b.hits - a.hits).slice(0, 15)

    // 2. Their repositories: 10 at most, without forks
    const loaded = await Promise.all(
      best.map(async ({ login, avatar }) => {
        try {
          const repos = await github<Item[]>(`/users/${login}/repos?per_page=100&sort=pushed`)
          return {
            login,
            avatar,
            repos: repos
              .filter((r) => !r.fork)
              .sort((a, b) => b.stargazers_count - a.stargazers_count)
              .slice(0, 10)
              .map((r) => ({
                name: r.name,
                description: r.description,
                language: r.language,
                topics: r.topics ?? [],
                pushed_at: r.pushed_at,
                stargazers_count: r.stargazers_count,
              })),
          }
        } catch {
          return null
        }
      }),
    )
    const candidates = loaded.filter((c) => c !== null)
    if (best.length > 0 && candidates.length === 0) throw new Error('No candidate could be loaded')
    const complete = candidates.length === best.length
    return Response.json(candidates, {
      headers: { 'Cache-Control': complete ? 'public, max-age=0, s-maxage=3600' : 'no-store' },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'GitHub unavailable' }, { status: 502 })
  }
}
