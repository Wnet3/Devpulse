import { lazy, Suspense, useEffect, useState } from 'react'
import { useI18n } from '../../shared/i18n'

const ActivityChart = lazy(() => import('./ActivityChart'))

type GitHubEvent = { id: string; type: string; repo: { name: string }; created_at: string }
type Item = { key: string; type: string; repo: string; date: string; count: number }

function group(events: GitHubEvent[]) {
  const items = new Map<string, Item>()
  for (const e of events) {
    const key = new Date(e.created_at).toDateString() + e.type + e.repo.name
    const item = items.get(key) ?? { key, type: e.type, repo: e.repo.name, date: e.created_at, count: 0 }
    item.count++
    items.set(key, item)
  }
  return [...items.values()]
}

function ago(date: string, locale: string) {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((start(new Date(date)) - start(new Date())) / 86_400_000)
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days, 'day')
}

export default function Activity({ login }: { login: string }) {
  const { t, locale } = useI18n()
  const [events, setEvents] = useState<GitHubEvent[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [all, setAll] = useState(false)

  useEffect(() => {
    fetch(`https://api.github.com/users/${login}/events/public?per_page=100`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(setEvents)
      .catch(() => setFailed(true))
  }, [login])

  const items = group(events ?? [])

  return (
    <>
      {!!events?.length && (
        <Suspense fallback={<p className="muted mt-4">{t.loading}</p>}>
          <ActivityChart events={events} />
        </Suspense>
      )}
      <section className="card mt-4 p-4">
        <h3 className="mb-4 text-sm font-semibold">{t.recent}</h3>
        {failed && <p className="muted text-sm">{t.activityError}</p>}
        {!failed && !events && <p className="muted text-sm">{t.loading}</p>}
        {events?.length === 0 && <p className="muted text-sm">{t.noActivity}</p>}
        <ul className="timeline">
          {items.slice(0, all ? items.length : 5).map((item) => (
            <li key={item.key}>
              <p className="muted text-xs">
                {ago(item.date, locale)}
                {item.count > 1 && ` · ${item.count} ${t.eventCount}`}
              </p>
              <p className="text-sm">
                {t.actions[item.type] ?? item.type}{' '}
                <a className="link break-all" href={`https://github.com/${item.repo}`}>
                  {item.repo}
                </a>
              </p>
            </li>
          ))}
        </ul>
        {items.length > 5 && (
          <button className="muted pl-7 text-sm" onClick={() => setAll(!all)}>
            {all ? t.less : t.more}
          </button>
        )}
      </section>
    </>
  )
}
