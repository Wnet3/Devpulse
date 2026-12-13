import { useEffect, useState } from 'react'
import { Activity } from './modules/activity'
import { fetchUser, ProfileCard } from './modules/profile'
import type { User } from './modules/profile'
import { fetchRepos, Languages, RepoList } from './modules/repos'
import type { Repo } from './modules/repos'
import { Stats } from './modules/stats'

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
      const [u, r] = await Promise.all([fetchUser(login), fetchRepos(login)])
      setRepos(r)
      setUser(u)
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
          <ProfileCard user={user} />
          <Stats login={user.login} />
          <Languages repos={repos} />
          <Activity login={user.login} />
          <RepoList repos={repos} />
        </>
      )}
    </main>
  )
}
