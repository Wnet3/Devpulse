import { useEffect, useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { paths } from '../../shared/router'
import { getAccessToken } from '../auth'
import type { Account } from '../auth'
import { fetchMine } from './api'
import type { Profile } from './api'
import { text } from './text'

// Beside the list on a wide screen: what you have published, or the way to publish
export default function MyRequest({ account }: { account: Account | null | undefined }) {
  const { t } = useI18n(text)
  // undefined: not known yet
  const [mine, setMine] = useState<Profile | null | undefined>(undefined)

  useEffect(() => {
    if (account === undefined) return
    if (account === null) return setMine(null)
    let cancelled = false
    setMine(undefined)
    ;(async () => {
      try {
        const token = await getAccessToken()
        const profile = token ? await fetchMine(token) : null
        if (!cancelled) setMine(profile)
      } catch {
        // The card is a shortcut: when it cannot be read it is simply not shown
      }
    })()
    return () => {
      cancelled = true
    }
  }, [account?.id, account === undefined])

  if (mine === undefined) return null

  const name = (names: Record<string, string>, value: string) => names[value] ?? value

  if (mine === null) {
    return (
      <section className="card dc-mine">
        <h2 className="text-sm font-semibold">{t.request.title}</h2>
        <p className="muted text-sm">{t.request.none}</p>
        <a className="primary dc-small dc-link-button" href={paths.discoverProfile} data-track="discover-join">{t.request.create}</a>
      </section>
    )
  }

  return (
    <section className="card dc-mine">
      <header className="dc-head">
        {mine.avatar ? <img className="dc-avatar" src={mine.avatar} alt="" width="44" height="44" /> : <span className="dc-avatar" />}
        <div className="dc-who">
          <h2 className="text-sm font-semibold">{t.request.title}</h2>
          <a className="muted text-xs break-all" href={paths.profile(mine.githubLogin)}>@{mine.githubLogin}</a>
        </div>
      </header>
      {!mine.visible && <p className="dc-error">{t.request.hidden}</p>}
      <p className="dc-seeking">
        <span className="muted">{t.directory.lookingFor}</span> {mine.seeking.map((value) => name(t.seekingValues, value)).join(' · ')}
      </p>
      <p className="muted text-xs">{name(t.levels, mine.level)} · {name(t.availabilities, mine.availability)}</p>
      {mine.github && (
        <>
          {mine.github.languages.length > 0 && (
            <p className="dc-chips">
              {mine.github.languages.slice(0, 5).map((language) => (
                <span key={language.name} className="dc-tag">{language.name}</span>
              ))}
            </p>
          )}
          <p className="text-sm">
            <b>{mine.github.publicRepos}</b> {t.github.repos}
          </p>
          {mine.github.pinned.length > 0 && (
            <ul className="text-sm">
              {mine.github.pinned.slice(0, 3).map((repo) => (
                <li key={repo.url}>
                  <a className="link break-all" href={repo.url} target="_blank" rel="noopener">{repo.name}</a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <a className="btn dc-small dc-link-button" href={paths.discoverProfile} data-track="discover-edit">{t.request.edit}</a>
    </section>
  )
}
