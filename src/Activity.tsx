import { lazy, Suspense, useEffect, useState } from 'react'
const ActivityChart = lazy(() => import('./ActivityChart'))

type GitHubEvent = {
  id: string
  type: string
  repo: { name: string }
  created_at: string
}

const labels: Record<string, string> = {
  PushEvent: 'Push',
  PullRequestEvent: 'Pull request',
  IssuesEvent: 'Issue',
  IssueCommentEvent: 'Commentaire',
  CreateEvent: 'Création',
  DeleteEvent: 'Suppression',
  WatchEvent: 'Étoile ajoutée',
  ForkEvent: 'Fork',
  ReleaseEvent: 'Version publiée',
}

export default function Activity({ login }: { login: string }) {
  const [events, setEvents] = useState<GitHubEvent[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch(`https://api.github.com/users/${login}/events/public?per_page=100`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(setEvents)
      .catch(() => setFailed(true))
  }, [login])

  return (
    <section className="mt-6">
      <h3 className="mb-2 font-semibold">Activité récente</h3>
      {failed && <p className="text-red-600">Activité indisponible</p>}
      {!failed && !events && <p>Chargement...</p>}
      {events?.length === 0 && <p>Aucune activité récente</p>}
      {!!events?.length && <Suspense fallback={<p>Chargement...</p>}><ActivityChart events={events} /></Suspense>}
      <ul className="space-y-1 text-sm">
        {events?.slice(0, 10).map((e) => (
          <li key={e.id} className="border-b py-1 break-words">
            <b>{labels[e.type] ?? e.type}</b> · {e.repo.name} ·{' '}
            {new Date(e.created_at).toLocaleDateString('fr-FR')}
          </li>
        ))}
      </ul>
    </section>
  )
}
