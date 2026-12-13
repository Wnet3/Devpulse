import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { tick, tooltip } from '../../shared/chart'
import { countLanguages } from './languages'

type Props = { repos: { language: string | null }[] }

export default function LanguageChart({ repos }: Props) {
  const data = countLanguages(repos)
  if (data.length === 0) return null

  return (
    <section className="card mt-4 p-4">
      <h3 className="mb-3 text-sm font-semibold">Langages (nombre de dépôts)</h3>
      <ResponsiveContainer width="100%" height={data.length * 34 + 30}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="language" width={90} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="total" name="Dépôts" fill="var(--bar)" activeBar={{ fill: 'var(--bar-active)' }} radius={4} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
