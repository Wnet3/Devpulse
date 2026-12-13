export type Candidate = {
  repo: string
  owner: string
  avatar: string
  type: string
  language: string | null
  topics: string[]
  text: string
}
export type Interests = { languages: string[]; topics: string[]; words: string[] }
export type Match = Interests & { login: string; avatar: string; projects: number }
type Source = {
  name?: string
  description?: string | null
  language: string | null
  topics?: string[]
  fork?: boolean
}

const ignored = new Set(
  ('the and for with from this that your you are our its using used use simple project projects ' +
    'app apps test tests demo repo code new tool tools example based open source library ' +
    'une des les pour avec dans mon mes sur est projet application github').split(' '),
)

const split = (text: string) =>
  (text.toLowerCase().match(/\p{L}{3,30}/gu) ?? []).filter((w) => !ignored.has(w))

function top(values: string[], limit: number, min = 1) {
  const counts = new Map<string, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts]
    .filter(([, n]) => n >= min)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([v]) => v)
}

export function interests(repos: Source[]): Interests {
  const own = repos.filter((r) => !r.fork)
  const languages = top(own.flatMap((r) => (r.language ? [r.language] : [])), 2)
  const topics = top(own.flatMap((r) => r.topics ?? []), 2)
  const names = new Set(languages.map((l) => l.toLowerCase()))
  const words = top(
    own.flatMap((r) => [...new Set(split(`${r.name ?? ''} ${r.description ?? ''}`))]),
    20,
    2,
  )
    .filter((w) => !names.has(w) && !topics.includes(w))
    .slice(0, 2 - topics.length)
  return { languages, topics, words }
}

export function rank(candidates: Candidate[], login: string, mine: Interests): Match[] {
  const people = new Map<string, Match>()
  const unique = new Map(candidates.map((c) => [c.repo, c]))
  for (const c of unique.values()) {
    if (c.type !== 'User' || c.owner.toLowerCase() === login.toLowerCase()) continue
    const topics = c.topics.filter((t) => mine.topics.includes(t))
    const found = new Set(split(c.text))
    const words = mine.words.filter((w) => found.has(w))
    const language = c.language && mine.languages.includes(c.language) ? c.language : null
    if (topics.length + words.length === 0 && !language) continue
    const person = people.get(c.owner) ?? {
      login: c.owner, avatar: c.avatar, languages: [], topics: [], words: [], projects: 0,
    }
    person.topics = [...new Set([...person.topics, ...topics])]
    person.words = [...new Set([...person.words, ...words])]
    if (language) person.languages = [...new Set([...person.languages, language])]
    person.projects++
    people.set(c.owner, person)
  }
  const score = (m: Match) =>
    m.topics.length * 3 + m.words.length * 2 + m.languages.length + Math.min(m.projects, 3)
  return [...people.values()].sort((a, b) => score(b) - score(a)).slice(0, 10)
}
