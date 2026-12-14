export type Project = {
  name: string
  description: string | null
  language: string | null
  topics?: string[]
  pushed_at?: string | null
  stargazers_count?: number
  fork?: boolean
}
export type Candidate = { login: string; avatar: string; repos: Project[] }
export type Match = {
  login: string
  avatar: string
  score: number
  shared: string[]
  pairs: { mine: string; theirs: string }[]
}
type Vector = Map<string, number>

const ignored = new Set(
  ('the and for with from this that your you are our its using used use simple project projects ' +
    'app apps test tests demo repo code new tool tools example based open source library ' +
    'random some stuff things various misc tree version private personal little just ' +
    'une des les pour avec dans mon mes sur est projet application github').split(' '),
)

export const tokens = (p: Project) =>
  (`${p.name} ${p.description ?? ''}`.toLowerCase().match(/\p{L}{3,30}/gu) ?? []).filter(
    (w) => !ignored.has(w),
  )

// The 10 most starred, then most recent, repositories, without forks
export function select(repos: Project[]) {
  return repos
    .filter((r) => !r.fork)
    .sort(
      (a, b) =>
        (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0) ||
        (b.pushed_at ?? '').localeCompare(a.pushed_at ?? ''),
    )
    .slice(0, 10)
}

export function jaccard(a: string[], b: string[]) {
  const x = new Set(a)
  const y = new Set(b)
  const common = [...x].filter((v) => y.has(v)).length
  const union = x.size + y.size - common
  return union ? common / union : 0
}

export function cosine(a: Vector, b: Vector) {
  let dot = 0
  for (const [key, v] of a) dot += v * (b.get(key) ?? 0)
  const norm = (m: Vector) => Math.sqrt([...m.values()].reduce((s, v) => s + v * v, 0))
  const size = norm(a) * norm(b)
  return size ? Math.min(1, dot / size) : 0
}

function count(values: string[]) {
  const counts: Vector = new Map()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  return counts
}

export function tfidf(projects: Project[]) {
  const words = projects.map(tokens)
  const df = count(words.flatMap((w) => [...new Set(w)]))
  return new Map<Project, Vector>(
    projects.map((p, i) => [
      p,
      new Map(
        [...count(words[i])].map(([w, tf]) => [
          w,
          tf * (Math.log((1 + projects.length) / (1 + (df.get(w) ?? 0))) + 1),
        ]),
      ),
    ]),
  )
}

const hasTopics = (p: Project) => (p.topics?.length ?? 0) > 0

// RepoSim = 0.55 J + 0.45 T, or T alone when a project has no topics
export function repoSim(a: Project, b: Project, vectors: Map<Project, Vector>) {
  const t = cosine(vectors.get(a) ?? new Map(), vectors.get(b) ?? new Map())
  if (!hasTopics(a) || !hasTopics(b)) return t
  return 0.55 * jaccard(a.topics ?? [], b.topics ?? []) + 0.45 * t
}

// PM = average of the best matches, in both directions
export function projectMatch<T>(a: T[], b: T[], sim: (x: T, y: T) => number) {
  if (!a.length || !b.length) return 0
  const mean = (from: T[], to: T[], f: (x: T, y: T) => number) =>
    from.reduce((sum, x) => sum + Math.max(...to.map((y) => f(x, y))), 0) / from.length
  return (mean(a, b, sim) + mean(b, a, (y, x) => sim(x, y))) / 2
}

const languages = (repos: Project[]) => repos.flatMap((r) => (r.language ? [r.language] : []))

// Months of the last push over one year
export function rhythm(repos: Project[], now: number) {
  const months = repos.flatMap((r) => {
    if (!r.pushed_at) return []
    const age = Math.floor((now - Date.parse(r.pushed_at)) / (30 * 86_400_000))
    return age >= 0 && age < 12 ? [String(age)] : []
  })
  return count(months)
}

export function rank(targetRepos: Project[], candidates: Candidate[], now: number): Match[] {
  const mine = select(targetRepos)
  const people = candidates
    .map((c) => ({ ...c, repos: select(c.repos) }))
    .filter((c) => c.repos.length > 0)
  const vectors = tfidf([...mine, ...people.flatMap((c) => c.repos)])
  const sim = (a: Project, b: Project) => repoSim(a, b, vectors)

  return people
    .map((c) => {
      // Similarity = 0.65 PM + 0.25 LS + 0.10 AS
      const score =
        0.65 * projectMatch(mine, c.repos, sim) +
        0.25 * cosine(count(languages(mine)), count(languages(c.repos))) +
        0.1 * cosine(rhythm(mine, now), rhythm(c.repos, now))

      const best = mine
        .flatMap((a) => c.repos.map((b) => ({ a, b, value: sim(a, b) })))
        .filter((p) => p.value > 0.1)
        .sort((x, y) => y.value - x.value)
      const pairs: typeof best = []
      for (const p of best) {
        if (pairs.length < 2 && !pairs.some((q) => q.a === p.a || q.b === p.b)) pairs.push(p)
      }

      const theirs = new Set([...languages(c.repos), ...c.repos.flatMap((r) => r.topics ?? [])])
      const own = new Set([...languages(mine), ...mine.flatMap((r) => r.topics ?? [])])

      return {
        login: c.login,
        avatar: c.avatar,
        score: Math.round(score * 100),
        shared: [...own].filter((v) => theirs.has(v)).slice(0, 6),
        pairs: pairs.map((p) => ({ mine: p.a.name, theirs: p.b.name })),
      }
    })
    .filter((m) => m.pairs.length > 0 || m.shared.length > 0)
    // Matching projects first, then close languages
    .sort((a, b) => Number(b.pairs.length > 0) - Number(a.pairs.length > 0) || b.score - a.score)
    .slice(0, 10)
}

// Search terms: main languages and topics, or words from popular projects
export function interests(repos: Project[]) {
  const own = repos.filter((r) => !r.fork)
  const top = (values: string[]) =>
    [...count(values)].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([v]) => v)
  const langs = top(languages(own))
  const topics = top(own.flatMap((r) => r.topics ?? []))
  const names = new Set(langs.map((l) => l.toLowerCase()))
  const found = new Map<string, { count: number; weight: number }>()
  for (const r of own) {
    for (const w of new Set(tokens(r))) {
      const item = found.get(w) ?? { count: 0, weight: 0 }
      item.count++
      item.weight += Math.log10((r.stargazers_count ?? 0) + 2)
      found.set(w, item)
    }
  }
  const words = [...found]
    .filter(([w, v]) => (v.count >= 2 || v.weight >= 2) && !names.has(w) && !topics.includes(w))
    .sort((a, b) => b[1].weight - a[1].weight)
    .slice(0, 2 - topics.length)
    .map(([w]) => w)
  return { languages: langs, topics, words }
}
