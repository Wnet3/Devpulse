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
          <Tooltip trigger="click" cursor={{ fill: "rgba(96,165,250,0.12)" }} contentStyle={{ background: "rgba(15,23,42,0.92)", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} itemStyle={{ color: "#93c5fd" }} />
          <Bar dataKey="total" name="Événements" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
