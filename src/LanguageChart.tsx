import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Props = { repos: { language: string | null }[] }

export default function LanguageChart({ repos }: Props) {
  const counts: Record<string, number> = {}
  for (const { language } of repos) {
    if (language) counts[language] = (counts[language] ?? 0) + 1
  }
  const data = Object.entries(counts)
    .map(([language, total]) => ({ language, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)

  if (data.length === 0) return null

  return (
    <section className="mt-6">
      <h3 className="mb-2 font-semibold">Langages (nombre de dépôts)</h3>
      <ResponsiveContainer width="100%" height={data.length * 40 + 30}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="language" width={90} />
          <Tooltip contentStyle={{ color: "#000" }} />
          <Bar dataKey="total" name="Dépôts" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
