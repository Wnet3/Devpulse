import { useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { paths } from '../../shared/router'
import type { Repo } from '../repos'
import { interests, rank } from './similarity'
import type { Match } from './similarity'

export default function Similar({ login, repos }: { login: string; repos: Repo[] }) {
  const { t } = useI18n()
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(true)
  const [all, setAll] = useState(false)
  const mine = interests(repos)

  async function find() {
    setLoading(true)
    setFailed(false)
    const params = new URLSearchParams({ user: login })
    mine.languages.forEach((v) => params.append('lang', v))
    mine.topics.forEach((v) => params.append('topic', v))
    mine.words.forEach((v) => params.append('word', v))
    try {
      const res = await fetch(`/api/similar?${params}`)
      if (!res.ok) throw new Error()
      setMatches(rank(repos, await res.json(), Date.now()))
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  if (mine.languages.length + mine.topics.length + mine.words.length === 0)
    return <p className="card muted mt-4 p-4 text-sm">{t.similar.noData}</p>

  if (!matches)
    return (
      <>
        <button className="btn mt-4 w-full py-2 text-sm font-medium" onClick={find} disabled={loading}>
          {loading ? t.loading : t.similar.find}
        </button>
        {failed && <p className="muted mt-2 text-xs">{t.similar.error}</p>}
      </>
    )

  return (
    <section className="card rows mt-4">
      <div className="flex items-center justify-between gap-2 p-4">
        <h3 className="text-sm font-semibold">
          {t.similar.title} ({matches.length})
        </h3>
        <button className="btn px-3 py-1 text-xs" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t.similar.hide : t.similar.show}
        </button>
      </div>
      {open && (
        <>
          <p className="muted p-4 text-xs">{matches.length ? t.similar.note : t.similar.none}</p>
          <ul className="rows">
            {matches.slice(0, all ? 10 : 5).map((m) => (
              <li key={m.login} className="p-4">
                <div className="flex items-center gap-3">
                  <img className="h-10 w-10 rounded-full" src={m.avatar} alt="" />
                  <div className="min-w-0 flex-1">
                    <a className="link text-sm font-semibold break-all" href={paths.profile(m.login)}>{m.login}</a>
                    <p className="text-xs font-semibold">{m.score}/100</p>
                  </div>
                  <a className="btn px-3 py-1 text-xs" href={paths.comparison(login, m.login)}>{t.similar.compare}</a>
                </div>
                {m.pairs.length > 0 && <p className="muted mt-3 text-xs">{t.similar.projects}</p>}
                {m.pairs.map((p) => (
                  <p key={p.mine + p.theirs} className="text-xs break-all">{p.mine} <span className="muted">⇄</span> {p.theirs}</p>
                ))}
                <p className="muted mt-2 text-xs">{m.shared.join(' · ')}</p>
              </li>
            ))}
          </ul>
          {matches.length > 5 && (
            <button className="muted w-full p-3 text-sm" onClick={() => setAll(!all)}>
              {all ? t.less : t.more}
            </button>
          )}
        </>
      )}
    </section>
  )
}
