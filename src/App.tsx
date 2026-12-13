import { useEffect, useState } from 'react'
import { Activity } from './modules/activity'
import { fetchUser, ProfileCard } from './modules/profile'
import type { User } from './modules/profile'
import { fetchRepos, Languages, RepoList } from './modules/repos'
import type { Repo } from './modules/repos'
import { Similar } from './modules/similar'
import { Stats } from './modules/stats'
import { Compare } from './modules/compare'
import { setLang, useI18n } from './shared/i18n'

export default function App() {
  const { lang, t } = useI18n()
  const comparing = new URLSearchParams(location.search).has('vs')
  const [name, setName] = useState(() => new URLSearchParams(location.search).get('user') ?? '')
  const [user, setUser] = useState<User | null>(null)
  const [repos, setRepos] = useState<Repo[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function search() {
    const login = name.trim()
    if (!login) return
    history.replaceState(null, '', '?user=' + encodeURIComponent(login))
    setLoading(true)
    setError('')
    setUser(null)
    try {
      const [u, r] = await Promise.all([fetchUser(login), fetchRepos(login)])
      setRepos(r)
      setUser(u)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!comparing) search()
  }, [])

  return (
    <main className="mx-auto max-w-xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold"><a href="/">DevPulse</a></h1>
        <a className="card mr-2 ml-auto px-3 py-1 text-xs" href={comparing ? '/' : '?vs=&user=' + encodeURIComponent(name)}>
          {comparing ? t.compare.back : t.compare.tab}
        </a>
        <button className="card px-3 py-1 text-xs" onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}>
          {lang === 'en' ? 'FR' : 'EN'}
        </button>
      </header>
      {comparing ? <Compare /> : <>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          search()
        }}
      >
        <input
          className="card min-w-0 flex-1 px-3 py-2 text-sm"
          placeholder={t.username}
          autoCapitalize="none"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="rounded-xl bg-[#238636] px-4 text-sm font-medium text-white" disabled={loading}>
          {loading ? '...' : t.search}
        </button>
      </form>

      {error && (
        <p className="mt-4 text-sm text-red-500">
          {t.errors[error as keyof typeof t.errors] ?? t.errors.unknown}
        </p>
      )}

      {user && (
        <>
          <ProfileCard user={user} />
          <Similar login={user.login} repos={repos} />
          <Stats login={user.login} />
          <Languages repos={repos} />
          <Activity login={user.login} />
          <RepoList repos={repos} />
        </>
      )}
      </>}
    </main>
  )
}
