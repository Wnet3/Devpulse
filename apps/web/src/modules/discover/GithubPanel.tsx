import { useI18n } from '../../shared/i18n'
import type { GithubSnapshot } from './api'
import { text } from './text'

// What the directory shows about someone's GitHub: taken by the server, never typed by the person
export default function GithubPanel({ snapshot }: { snapshot: GithubSnapshot | null }) {
  const { t, locale } = useI18n(text)

  if (!snapshot) return <p className="muted mt-4 text-sm">{t.github.pending}</p>

  return (
    <section className="card dc-github">
      <h2 className="text-sm font-semibold">{t.github.title}</h2>
      <p className="mt-2 text-sm">
        <b>{snapshot.publicRepos}</b> {t.github.repos}
      </p>
      {snapshot.languages.length > 0 && (
        <p className="dc-chips mt-2">
          {snapshot.languages.map((language) => (
            <span key={language.name} className="dc-tag">{language.name}</span>
          ))}
        </p>
      )}
      {snapshot.pinned.length > 0 && (
        <>
          <h3 className="muted mt-3 text-xs">{t.github.pinned}</h3>
          <ul className="mt-1 text-sm">
            {snapshot.pinned.map((repo) => (
              <li key={repo.url}>
                <a className="link break-all" href={repo.url} target="_blank" rel="noopener">{repo.name}</a>
                {repo.language && <span className="muted"> · {repo.language}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="muted mt-3 text-xs">
        {t.github.updated} {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(snapshot.syncedAt))}
      </p>
    </section>
  )
}
