import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { tick, tooltip } from '../../shared/design'
import { useI18n } from '../../shared/i18n'
import { eventsPerDay } from './eventsPerDay'
import { text } from './text'

type Props = { events: { created_at: string }[] }

export default function ActivityChart({ events }: Props) {
  const { t, locale } = useI18n(text)
  return (
    <div className="card mt-4 p-4">
      <h3 className="mb-3 text-sm font-semibold">{t.perDay}</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={eventsPerDay(events, locale)}>
          <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} width={28} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="total" name={t.events} fill="var(--bar)" activeBar={{ fill: 'var(--bar-active)' }} radius={3} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
