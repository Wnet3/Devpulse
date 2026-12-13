import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { eventsPerDay } from './activity'

type Props = { events: { created_at: string }[] }

export default function ActivityChart({ events }: Props) {
  return (
    <div className="mb-3">
      <p className="text-xs">Événements par jour (UTC), 100 derniers au maximum</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={eventsPerDay(events)}>
          <XAxis dataKey="day" />
          <YAxis allowDecimals={false} width={30} />
          <Tooltip contentStyle={{ color: '#000' }} />
          <Bar dataKey="total" name="Événements" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
