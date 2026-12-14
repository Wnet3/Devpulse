import { useEffect, useState } from 'react'
import { fetchUser, ProfileCard } from '../modules/profile'
import type { User } from '../modules/profile'
import { fetchRepos } from '../modules/repos'
import type { Repo } from '../modules/repos'
import { useI18n } from '../shared/i18n'
import SearchForm from './SearchForm'
import TabPanels from './TabPanels'
import './pages.css'

export default function Profile({ params }: { params: string[] }) {
  const [login, tab] = params
  const { t } = useI18n()
  const [data, setData] = useState<{ user: User; repos: Repo[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([fetchUser(login), fetchRepos(login)])
      .then(([user, repos]) => active && setData({ user, repos }))
      .catch((e) => active && setError(e instanceof Error ? e.message : 'unknown'))
    return () => {
      active = false
    }
  }, [login])

  return (
    <>
      <SearchForm initial={login} />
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
            <TabPanels slug={tab} user={data.user} repos={data.repos} />
          </div>
        </div>
      )}
    </>
  )
}
