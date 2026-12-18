import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { tick, tooltip } from '../../shared/design'
import { useI18n } from '../../shared/i18n'
import { countLanguages } from './countLanguages'
import { text } from './text'

type Props = { repos: { language: string | null }[] }

export default function LanguageChart({ repos }: Props) {
  const { t } = useI18n(text)
  const data = countLanguages(repos)
  if (data.length === 0) return null

  return (
    <section className="card mt-4 p-4">
      <h3 className="mb-3 text-sm font-semibold">{t.languages}</h3>
      <ResponsiveContainer width="100%" height={data.length * 34 + 30}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="language" width={90} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="total" name={t.reposTitle} fill="var(--bar)" activeBar={{ fill: 'var(--bar-active)' }} radius={4} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  )
}
