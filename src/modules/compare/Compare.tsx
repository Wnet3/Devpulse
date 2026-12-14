import { lazy, Suspense, useEffect, useState } from 'react'
import { github } from '../../shared/github'
import { useI18n } from '../../shared/i18n'
import { fetchUser } from '../profile'
import type { User } from '../profile'
import { fetchRepos } from '../repos'
import type { Repo } from '../repos'
import { sharedLanguages } from './metrics'

const CompareChart = lazy(() => import('./CompareChart'))

type Account = { user: User; repos: Repo[]; events: { created_at: string }[]; prs: number[] | null }

async function load(login: string): Promise<Account> {
  const id = encodeURIComponent(login)
  const [user, repos, events, prs] = await Promise.all([
    fetchUser(login),
    fetchRepos(login),
    github<{ created_at: string }[]>(`/users/${id}/events/public?per_page=100`),
    fetch(`/api/stats?user=${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => (data ? (data.values.slice(1) as number[]) : null))
      .catch(() => null),
  ])
  return { user, repos, events, prs }
}

function Duel({ label, a, b }: { label: string; a: number | null; b: number | null }) {
  const { locale } = useI18n()
  const format = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })
  const total = (a ?? 0) + (b ?? 0)
  return (
    <div className="p-4">
      <div className="flex items-baseline justify-between gap-2">
        <b className="text-lg">{a === null ? '—' : format.format(a)}</b>
        <span className="muted text-xs">{label}</span>
        <b className="text-lg">{b === null ? '—' : format.format(b)}</b>
      </div>
      {a !== null && b !== null && total > 0 && (
        <div className="mt-2 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
          <div style={{ width: `${(a / total) * 100}%`, background: 'var(--a)' }} />
          <div className="flex-1" style={{ background: 'var(--b)' }} />
        </div>
      )}
    </div>
  )
}

export default function Compare() {
  const { t } = useI18n()
  const params = new URLSearchParams(location.search)
  const [first, setFirst] = useState(params.get('user') ?? '')
  const [second, setSecond] = useState(params.get('vs') ?? '')
  const [pair, setPair] = useState<[Account, Account] | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  async function run(x = first.trim(), y = second.trim()) {
    if (!x || !y) return
    history.replaceState(null, '', `?user=${encodeURIComponent(x)}&vs=${encodeURIComponent(y)}`)
    setLoading(true)
    setError('')
    setPair(null)
    setCopied(false)
    try {
      setPair(await Promise.all([load(x), load(y)]))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    run()
  }, [])

  function swap() {
    setFirst(second)
    setSecond(first)
    if (pair) {
      setPair([pair[1], pair[0]])
      setCopied(false)
      history.replaceState(null, '', `?user=${pair[1].user.login}&vs=${pair[0].user.login}`)
    }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const stars = (repos: Repo[]) => repos.reduce((sum, r) => sum + r.stargazers_count, 0)
  const input = 'card min-w-0 px-3 py-2 text-sm'

  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">{t.home.compareTitle}</h1>
      <form
        className="grid gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          run()
        }}
      >
        <input className={input} placeholder={t.compare.first} autoCapitalize="none" value={first} onChange={(e) => setFirst(e.target.value)} />
        <input className={input} placeholder={t.compare.second} autoCapitalize="none" value={second} onChange={(e) => setSecond(e.target.value)} />
        <div className="flex gap-2">
          <button type="button" className="card px-4 text-sm" onClick={swap}>⇅ {t.compare.swap}</button>
          <button className="flex-1 rounded-xl bg-[#238636] py-2 text-sm font-medium text-white" disabled={loading}>
            {loading ? '...' : t.compare.go}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 text-sm text-red-500">
          {t.errors[error as keyof typeof t.errors] ?? t.errors.unknown}
        </p>
      )}

      {pair && (() => {
        const [a, b] = pair
        const languages = sharedLanguages(a.repos, b.repos)
        const groups = [
          [t.compare.both, languages.both],
          [`${t.compare.only} ${a.user.login}`, languages.onlyA],
          [`${t.compare.only} ${b.user.login}`, languages.onlyB],
        ] as const
        return (
          <>
            <section className="card mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 p-4 text-center">
              {[a, b].map((side, i) => (
                <div key={i} className={i === 0 ? 'col-start-1 row-start-1 min-w-0' : 'col-start-3 row-start-1 min-w-0'}>
                  <img className="mx-auto h-20 w-20 rounded-full border-4" style={{ borderColor: i === 0 ? 'var(--a)' : 'var(--b)' }} src={side.user.avatar_url} alt="" />
                  <p className="mt-2 text-sm font-semibold break-words">{side.user.name ?? side.user.login}</p>
                  <p className="muted text-xs break-all">@{side.user.login}</p>
                </div>
              ))}
              <span className="muted col-start-2 row-start-1 text-sm font-semibold">VS</span>
            </section>

            <section className="card rows mt-4">
              <Duel label={t.followers} a={a.user.followers} b={b.user.followers} />
              <Duel label={t.reposTitle} a={a.user.public_repos} b={b.user.public_repos} />
              <Duel label={t.compare.stars} a={stars(a.repos)} b={stars(b.repos)} />
              <Duel label={t.prs} a={a.prs?.[0] ?? null} b={b.prs?.[0] ?? null} />
              <Duel label={t.merged} a={a.prs?.[1] ?? null} b={b.prs?.[1] ?? null} />
            </section>

            <section className="card rows mt-4">
              {groups.map(([label, list]) => (
                <div key={label} className="p-4">
                  <p className="muted mb-2 text-xs">{label}</p>
                  <div className="flex flex-wrap gap-2">
                    {list.length === 0 && <span className="muted text-xs">—</span>}
                    {list.map((l) => (
                      <span key={l} className="card px-2 py-1 text-xs">{l}</span>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            <Suspense fallback={<p className="muted mt-4">{t.loading}</p>}>
              <CompareChart a={{ name: a.user.login, events: a.events }} b={{ name: b.user.login, events: b.events }} />
            </Suspense>

            <p className="muted mt-3 text-xs">{t.compare.note}</p>
            <button className="card mt-3 w-full py-2 text-sm" onClick={share}>
              {copied ? t.compare.copied : t.compare.share}
            </button>
          </>
        )
      })()}
    </>
  )
}
