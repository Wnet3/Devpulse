import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { tick, tooltip } from '../../shared/design'
import { useI18n } from '../../shared/i18n'
import { commonPeriod } from './metrics'
import { text } from './text'

type Side = { name: string; events: { created_at: string }[] }

export default function CompareChart({ a, b }: { a: Side; b: Side }) {
  const { t, locale } = useI18n(text)
  const data = commonPeriod(a.events, b.events, Date.now()).map((d) => ({
    day: new Date(d.time).toLocaleDateString(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    a: d.a,
    b: d.b,
  }))

  return (
    <div className="card mt-4 p-4">
      <h3 className="text-sm font-semibold">{t.activity}</h3>
      <p className="muted mb-3 text-xs">{t.period}</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data}>
          <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} width={28} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="a" name={a.name} fill="var(--a)" radius={3} />
          <Bar dataKey="b" name={b.name} fill="var(--b)" radius={3} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
