import type { Repo } from './types'

export default function RepoList({ repos }: { repos: Repo[] }) {
  return (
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
  )
}
