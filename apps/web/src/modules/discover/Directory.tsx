import { useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { paths } from '../../shared/router'
import type { Account } from '../auth'
import FilterBar from './FilterBar'
import { anyFilter, noFilters } from './filters'
import MyRequest from './MyRequest'
import PersonCard from './PersonCard'
import { text } from './text'
import { useDirectory } from './useDirectory'

// The page of /discover: the requests of others in the middle, yours beside them
export default function Directory({ account }: { account: Account | null | undefined }) {
  const { t, common } = useI18n(text)
  const [filters, setFilters] = useState(noFilters)
  const list = useDirectory(filters, account === undefined ? undefined : (account?.id ?? null))
  const filtered = anyFilter(filters)

  return (
    <div className="dc-page">
      <div className="dc-layout">
        <div className="dc-feed">
          <h1 className="dc-title">{t.title}</h1>

          <a className="card dc-compose" href={paths.discoverProfile} data-track="discover-compose">
            {account?.avatar ? <img className="dc-avatar" src={account.avatar} alt="" width="44" height="44" /> : <span className="dc-avatar" />}
            <span className="muted dc-compose-text">{t.directory.compose}</span>
            <span className="primary dc-small">{t.directory.publish}</span>
          </a>

          <FilterBar filters={filters} onChange={setFilters} />

          {list.status === 'loading' && <p className="muted text-sm">{common.loading}</p>}
          {list.status === 'failed' && (
            <div className="dc-empty">
              <p className="text-sm">{t.directory.loadError}</p>
              <button className="btn dc-small" onClick={list.retry}>{t.retry}</button>
            </div>
          )}
          {list.status === 'ready' && list.people.length === 0 && (
            <div className="dc-empty">
              <p className="muted text-sm">{filtered ? t.directory.noMatch : t.directory.empty}</p>
              {filtered && (
                <button className="btn dc-small" data-track="discover-clear" onClick={() => setFilters(noFilters)}>{t.directory.clear}</button>
              )}
            </div>
          )}

          {list.people.map((person) => (
            <PersonCard
              key={person.githubLogin}
              person={person}
              signedIn={Boolean(account)}
              own={account?.login.toLowerCase() === person.githubLogin.toLowerCase()}
            />
          ))}

          {list.status === 'moreFailed' && <p className="dc-error">{t.directory.loadError}</p>}
          {list.people.length > 0 && list.hasMore && (
            <button className="btn dc-small dc-loadmore" data-track="discover-load-more" onClick={list.loadMore} disabled={list.status === 'more'}>
              {list.status === 'more' ? common.loading : t.directory.more}
            </button>
          )}
        </div>

        <aside className="dc-side">
          <MyRequest account={account} />
        </aside>
      </div>
    </div>
  )
}
