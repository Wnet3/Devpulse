const auth: Record<string, string> = process.env.GITHUB_TOKEN
  ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
  : {}

export async function GET(request: Request) {
  const login = new URL(request.url).searchParams.get('user') ?? ''
  if (!/^[a-z\d-]{1,39}$/i.test(login))
    return Response.json({ error: 'Invalid username' }, { status: 400 })

  const api = 'https://api.github.com/search'
  const urls = [
    `${api}/commits?q=author:${login}&per_page=1`,
    `${api}/issues?q=author:${login}+type:pr&per_page=1`,
    `${api}/issues?q=author:${login}+type:pr+is:merged&per_page=1`,
  ]
  try {
    const values = await Promise.all(
      urls.map(async (url) => {
        const res = await fetch(url, {
          headers: {
            ...auth,
            'User-Agent': 'devpulse',
          },
        })
        if (!res.ok) throw new Error(`GitHub ${res.status}`)
        const data = (await res.json()) as { total_count: number }
        return data.total_count
      }),
    )
    return Response.json(
      { values, at: Date.now() },
      { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } },
    )
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'GitHub unavailable' }, { status: 502 })
  }
}
