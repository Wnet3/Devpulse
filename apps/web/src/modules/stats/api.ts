export type StatsData = { values: number[]; at: number }

export async function fetchStats(login: string): Promise<StatsData> {
  const res = await fetch(`/api/stats?user=${encodeURIComponent(login)}`)
  if (!res.ok) throw new Error('stats')
  return res.json()
}
