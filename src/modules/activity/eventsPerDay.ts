export function eventsPerDay(events: { created_at: string }[]) {
  const counts: Record<string, number> = {}
  for (const { created_at } of events) {
    const day = created_at.slice(0, 10)
    counts[day] = (counts[day] ?? 0) + 1
  }
  const days = Object.keys(counts).sort()
  if (days.length === 0) return []
  const result = []
  const end = Date.parse(days[days.length - 1])
  for (let t = Date.parse(days[0]); t <= end; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10)
    const label = `${day.slice(8)}/${day.slice(5, 7)}`
    result.push({ day: label, total: counts[day] ?? 0 })
  }
  return result
}
