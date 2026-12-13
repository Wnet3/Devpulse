type Item = {
  full_name: string
  language: string | null
  topics?: string[]
  owner: { login: string; avatar_url: string; type: string }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const languages = params.getAll('lang').slice(0, 2)
  const topics = params.getAll('topic').slice(0, 2)
  const valid =
    languages.every((l) => /^[A-Za-z0-9+#. -]{1,30}$/.test(l)) &&
    topics.every((t) => /^[a-z0-9-]{1,50}$/.test(t))
  if (!valid || languages.length + topics.length === 0)
    return Response.json({ error: 'Invalid request' }, { status: 400 })

  const since = new Date(Date.now() - 180 * 86_400_000).toISOString().slice(0, 10)
  const recent = `stars:5..500 pushed:>${since}`
  const queries = topics.map((t) => `topic:${t} stars:2..2000`)
  if (topics.length === 0) queries.push(...languages.map((l) => `language:"${l}" ${recent}`))
  else if (languages.length)
    queries.push(`${languages.map((l) => `language:"${l}"`).join(' ')} ${recent}`)

  try {
    const results = await Promise.all(
      queries.map(async (q) => {
        const res = await fetch(
          `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&per_page=50`,
          { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'devpulse' } },
        )
        if (!res.ok) throw new Error(`GitHub ${res.status}`)
        return ((await res.json()) as { items: Item[] }).items
      }),
    )
    const repos = results.flat().map((r) => ({
      repo: r.full_name,
      owner: r.owner.login,
      avatar: r.owner.avatar_url,
      type: r.owner.type,
      language: r.language,
      topics: r.topics ?? [],
    }))
    return Response.json(repos, {
      headers: { 'Cache-Control': 'public, max-age=0, s-maxage=3600' },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'GitHub unavailable' }, { status: 502 })
  }
}
