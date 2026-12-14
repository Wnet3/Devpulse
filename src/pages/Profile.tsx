import { useEffect, useState } from 'react'
import { Activity } from '../modules/activity'
import { fetchUser, ProfileCard } from '../modules/profile'
import type { User } from '../modules/profile'
import { fetchRepos, Languages, RepoList } from '../modules/repos'
import type { Repo } from '../modules/repos'
import { Similar } from '../modules/similar'
import { Stats } from '../modules/stats'
import { useI18n } from '../shared/i18n'
import SearchForm from './SearchForm'
import './pages.css'

export default function Profile({ param }: { param: string }) {
  const { t } = useI18n()
  const [data, setData] = useState<{ user: User; repos: Repo[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([fetchUser(param), fetchRepos(param)])
      .then(([user, repos]) => active && setData({ user, repos }))
      .catch((e) => active && setError(e instanceof Error ? e.message : 'unknown'))
    return () => {
      active = false
    }
  }, [param])

  return (
    <>
      <SearchForm initial={param} />
      {error && (
        <p className="mt-4 text-sm text-red-500">
          {t.errors[error as keyof typeof t.errors] ?? t.errors.unknown}
        </p>
      )}
      {!data && !error && <p className="muted mt-4 text-sm">{t.loading}</p>}
      {data && (
        <div className="profile">
          <aside>
            <ProfileCard user={data.user} />
          </aside>
          <div className="profile-main">
            <Similar login={data.user.login} repos={data.repos} />
            <Stats login={data.user.login} />
            <Languages repos={data.repos} />
            <Activity login={data.user.login} />
            <RepoList repos={data.repos} />
          </div>
        </div>
      )}
    </>
  )
}
