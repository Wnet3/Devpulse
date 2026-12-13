import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { countLanguages } from './languages'

type Props = { repos: { language: string | null }[] }

export default function LanguageChart({ repos }: Props) {
  const data = countLanguages(repos)

  if (data.length === 0) return null

  return (
    <section className="mt-6">
      <h3 className="mb-2 font-semibold">Langages (nombre de dépôts)</h3>
      <ResponsiveContainer width="100%" height={data.length * 40 + 30}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" allowDecimals={false} />
          <YAxis type="category" dataKey="language" width={90} />
          <Tooltip trigger="click" cursor={{ fill: "rgba(96,165,250,0.12)" }} contentStyle={{ background: "rgba(15,23,42,0.92)", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} itemStyle={{ color: "#93c5fd" }} />
          <Bar dataKey="total" name="Dépôts" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
