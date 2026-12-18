type Repo = { language: string | null }
type Event = { created_at: string }
const DAY = 86_400_000

export function sharedLanguages(a: Repo[], b: Repo[]) {
  const set = (repos: Repo[]) => new Set(repos.flatMap((r) => (r.language ? [r.language] : [])))
  const x = set(a)
  const y = set(b)
  return {
    both: [...x].filter((l) => y.has(l)),
    onlyA: [...x].filter((l) => !y.has(l)),
    onlyB: [...y].filter((l) => !x.has(l)),
  }
}

// Same period for both: a list cut at 100 events shortens the window
export function commonPeriod(a: Event[], b: Event[], now: number) {
  let start = now - 29 * DAY
  for (const list of [a, b]) {
    if (list.length < 100) continue
    const oldest = Math.min(...list.map((e) => Date.parse(e.created_at)))
    start = Math.max(start, Math.floor(oldest / DAY) * DAY + DAY)
  }
  const days = []
  for (let time = Math.floor(start / DAY) * DAY; time <= now; time += DAY) {
    const day = new Date(time).toISOString().slice(0, 10)
    const count = (list: Event[]) => list.filter((e) => e.created_at.startsWith(day)).length
    days.push({ time, a: count(a), b: count(b) })
  }
  return days
}
