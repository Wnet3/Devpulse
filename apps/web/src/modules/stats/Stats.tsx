import { useEffect, useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { fetchStats } from './api'
import type { StatsData } from './api'
import { text } from './text'

export default function Stats({ login }: { login: string }) {
  const { t, locale } = useI18n(text)
  const [data, setData] = useState<StatsData | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetchStats(login)
      .then(setData)
      .catch(() => setFailed(true))
  }, [login])

  if (failed) return <p className="card muted mt-4 p-4 text-sm">{t.statsError}</p>

  const format = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })

  return (
    <section className="card rows mt-4 text-center">
      <div className="cols grid grid-cols-3">
        {[t.commits, t.prs, t.merged].map((name, i) => (
          <div key={name} className="p-3">
            <p className="text-xl font-semibold">{data ? format.format(data.values[i]) : '...'}</p>
            <p className="muted text-xs">{name}</p>
          </div>
        ))}
      </div>
      {data && (
        <p className="muted p-2 text-xs">
          {t.updatedAt}{' '}
          {new Date(data.at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
    </section>
  )
}
