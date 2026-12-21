import { useI18n } from '../../shared/i18n'
import { text } from './text'
import type { Repo } from './types'

export default function RepoList({ repos }: { repos: Repo[] }) {
  const { t } = useI18n(text)
  return (
    <section className="card rows mt-4">
      <h3 className="p-4 text-sm font-semibold">{t.reposTitle}</h3>
      <ul className="rows">
        {repos.map((repo) => (
          <li key={repo.id} className="p-4">
            <a className="link text-sm font-semibold break-all" data-track="repo-open" href={repo.html_url}>
              {repo.name}
            </a>
            {repo.description && <p className="muted mt-1 text-xs">{repo.description}</p>}
            <p className="muted mt-2 text-xs">
              {repo.language ?? t.other} · ★ {repo.stargazers_count}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
