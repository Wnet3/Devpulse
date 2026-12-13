import { lazy, Suspense, useEffect, useState } from 'react'
import Stats from './Stats'
import Activity from './Activity'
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
  language: string | null
  stargazers_count: number
}

export default function App() {
  const [name, setName] = useState(() => new URLSearchParams(location.search).get("user") ?? "")
  const [user, setUser] = useState<User | null>(null)
  const [repos, setRepos] = useState<Repo[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function search() {
    const login = name.trim()
    if (!login) return
    history.replaceState(null, "", "?user=" + encodeURIComponent(login))
    setLoading(true)
    setError('')
    setUser(null)
    try {
      const url = `https://api.github.com/users/${encodeURIComponent(login)}`
      const [u, r] = await Promise.all([
        fetch(url),
        fetch(`${url}/repos?sort=updated&per_page=100`),
      ])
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
      <h1 className="mb-4 text-2xl font-bold">DevPulse</h1>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          search()
        }}
      >
        <input
          className="min-w-0 flex-1 rounded border p-2"
          placeholder="Pseudo GitHub"
          autoCapitalize="none"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="rounded bg-black px-4 text-white dark:bg-white dark:text-black" disabled={loading}>
          {loading ? '...' : 'Chercher'}
        </button>
      </form>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {user && (
        <>
          <section className="mt-6 flex items-center gap-4">
            <img className="h-20 w-20 rounded-full" src={user.avatar_url} alt="" />
            <div>
              <h2 className="text-xl font-semibold">{user.name ?? user.login}</h2>
              <p>{user.bio}</p>
              <p className="text-sm">
                {user.public_repos} dépôts · {user.followers} abonnés
              </p>
            </div>
          </section>
          <Stats key={"stats-" + user.login} login={user.login} />
          <Suspense fallback={<p>Chargement...</p>}><LanguageChart repos={repos} /></Suspense>
          <Activity key={user.login} login={user.login} />
          <ul className="mt-6 space-y-2">
            {repos.map((repo) => (
              <li key={repo.id} className="rounded border p-3">
                <a className="font-medium underline" href={repo.html_url}>
                  {repo.name}
                </a>
                <p className="text-sm">
                  {repo.language ?? 'Autre'} · ★ {repo.stargazers_count}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
