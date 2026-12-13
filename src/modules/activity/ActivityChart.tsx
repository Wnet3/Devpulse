import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { eventsPerDay } from './eventsPerDay'
import { tick, tooltip } from '../../shared/chart'

type Props = { events: { created_at: string }[] }

export default function ActivityChart({ events }: Props) {
  return (
    <div className="card mt-4 p-4">
      <h3 className="mb-3 text-sm font-semibold">Événements par jour (UTC), 100 derniers au maximum</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={eventsPerDay(events)}>
          <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} width={28} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="total" name="Événements" fill="var(--bar)" activeBar={{ fill: 'var(--bar-active)' }} radius={3} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
