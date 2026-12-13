export type Candidate = {
  repo: string
  owner: string
  avatar: string
  type: string
  language: string | null
  topics: string[]
}
export type Interests = { languages: string[]; topics: string[] }
export type Match = Interests & { login: string; avatar: string; projects: number }
type Source = { language: string | null; topics?: string[]; fork?: boolean }

function top(values: string[], limit: number) {
  const counts = new Map<string, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([v]) => v)
}

export function interests(repos: Source[]): Interests {
  const own = repos.filter((r) => !r.fork)
  return {
    languages: top(own.flatMap((r) => (r.language ? [r.language] : [])), 2),
    topics: top(own.flatMap((r) => r.topics ?? []), 2),
  }
}

export function rank(candidates: Candidate[], login: string, mine: Interests): Match[] {
  const people = new Map<string, Match>()
  const unique = new Map(candidates.map((c) => [c.repo, c]))
  for (const c of unique.values()) {
    if (c.type !== 'User' || c.owner.toLowerCase() === login.toLowerCase()) continue
    const person = people.get(c.owner) ?? {
      login: c.owner, avatar: c.avatar, languages: [], topics: [], projects: 0,
    }
    const topics = c.topics.filter((t) => mine.topics.includes(t))
    const language = c.language && mine.languages.includes(c.language) ? c.language : null
    if (topics.length === 0 && !language) continue
    person.topics = [...new Set([...person.topics, ...topics])]
    if (language) person.languages = [...new Set([...person.languages, language])]
    person.projects++
    people.set(c.owner, person)
  }
  const score = (m: Match) => m.topics.length * 3 + m.languages.length + Math.min(m.projects, 3)
  return [...people.values()].sort((a, b) => score(b) - score(a)).slice(0, 10)
}
