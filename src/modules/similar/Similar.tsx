import { useState } from 'react'
import { useI18n } from '../../shared/i18n'
import type { Repo } from '../repos'
import { interests, rank } from './rank'
import type { Match } from './rank'

export default function Similar({ login, repos }: { login: string; repos: Repo[] }) {
  const { t } = useI18n()
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const mine = interests(repos)

  async function find() {
    setLoading(true)
    setFailed(false)
    const params = new URLSearchParams()
    mine.languages.forEach((l) => params.append('lang', l))
    mine.topics.forEach((topic) => params.append('topic', topic))
    try {
      const res = await fetch(`/api/similar?${params}`)
      if (!res.ok) throw new Error()
      setMatches(rank(await res.json(), login, mine))
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  if (mine.languages.length + mine.topics.length === 0)
    return <p className="card muted mt-4 p-4 text-sm">{t.similar.noData}</p>

  if (!matches)
    return (
      <>
        <button className="card mt-4 w-full py-2 text-sm font-medium" onClick={find} disabled={loading}>
          {loading ? t.loading : t.similar.find}
        </button>
        {failed && <p className="muted mt-2 text-xs">{t.similar.error}</p>}
      </>
    )

  return (
    <section className="card rows mt-4">
      <div className="p-4">
        <h3 className="text-sm font-semibold">{t.similar.title}</h3>
        {mine.topics.length === 0 && <p className="muted mt-1 text-xs">{t.similar.weak}</p>}
        {matches.length === 0 && <p className="muted mt-1 text-xs">{t.similar.none}</p>}
      </div>
      <ul className="rows">
        {matches.map((m) => (
          <li key={m.login} className="flex items-center gap-3 p-4">
            <img className="h-10 w-10 rounded-full" src={m.avatar} alt="" />
            <div className="min-w-0 flex-1">
              <a className="link text-sm font-semibold break-all" href={`?user=${m.login}`}>{m.login}</a>
              <p className="muted text-xs">{[...m.languages, ...m.topics].join(' · ')}</p>
              <p className="muted text-xs">{t.similar.projects}: {m.projects}</p>
            </div>
            <a className="card px-3 py-1 text-xs" href={`?user=${login}&vs=${m.login}`}>{t.similar.compare}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
