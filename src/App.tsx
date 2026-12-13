import { lazy, Suspense, useEffect, useState } from 'react'
import Activity from './Activity'
import Stats from './Stats'

const LanguageChart = lazy(() => import('./LanguageChart'))

type User = {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  public_repos: number
  followers: number
}

type Repo = {
  id: number
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
}

export default function App() {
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
      const url = `https://api.github.com/users/${encodeURIComponent(login)}`
      const [u, r] = await Promise.all([fetch(url), fetch(`${url}/repos?sort=updated&per_page=100`)])
      if (u.status === 404) throw new Error('Utilisateur introuvable')
      if ([u.status, r.status].some((s) => s === 403 || s === 429))
        throw new Error('Limite GitHub atteinte, réessaie plus tard')
      if (!u.ok || !r.ok) throw new Error('Erreur GitHub')
      setRepos(await r.json())
      setUser(await u.json())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    search()
  }, [])

  return (
    <main className="mx-auto max-w-xl p-4">
      <h1 className="mb-4 text-xl font-semibold">DevPulse</h1>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          search()
        }}
      >
        <input
          className="card min-w-0 flex-1 px-3 py-2 text-sm"
          placeholder="Pseudo GitHub"
          autoCapitalize="none"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="rounded-xl bg-[#238636] px-4 text-sm font-medium text-white" disabled={loading}>
          {loading ? '...' : 'Chercher'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      {user && (
        <>
          <section className="card mt-4 flex items-center gap-4 p-4">
            <img className="h-16 w-16 rounded-full" src={user.avatar_url} alt="" />
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">{user.name ?? user.login}</h2>
              <p className="muted text-sm">{user.bio}</p>
              <p className="muted text-xs">
                {user.public_repos} dépôts · {user.followers} abonnés
              </p>
            </div>
          </section>
          <Stats login={user.login} />
          <Suspense fallback={<p className="muted mt-4">Chargement...</p>}>
            <LanguageChart repos={repos} />
          </Suspense>
          <Activity login={user.login} />
          <section className="card rows mt-4">
            <h3 className="p-4 text-sm font-semibold">Dépôts</h3>
            <ul className="rows">
              {repos.map((repo) => (
                <li key={repo.id} className="p-4">
                  <a className="link text-sm font-semibold break-all" href={repo.html_url}>
                    {repo.name}
                  </a>
                  {repo.description && <p className="muted mt-1 text-xs">{repo.description}</p>}
                  <p className="muted mt-2 text-xs">
                    {repo.language ?? 'Autre'} · ★ {repo.stargazers_count}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  )
}
