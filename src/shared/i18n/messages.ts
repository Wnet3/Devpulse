const en = {
  username: 'GitHub username', search: 'Search',
  repositories: 'repositories', followers: 'followers',
  reposTitle: 'Repositories', other: 'Other', loading: 'Loading...',
  languages: 'Languages (by repository)',
  commits: 'Indexed commits', prs: 'Pull requests', merged: 'Merged PRs',
  statsError: 'Statistics unavailable', updatedAt: 'Updated at',
  perDay: 'Events per day (UTC), last 100 at most',
  events: 'Events', eventCount: 'events',
  recent: 'Recent activity', activityError: 'Activity unavailable',
  noActivity: 'No recent activity', less: 'Show less', more: 'Show more →',
  errors: {
    notFound: 'User not found', limit: 'GitHub limit reached, try again later',
    github: 'GitHub error', unknown: 'Unknown error',
  },
  actions: {
    PushEvent: 'Pushed to', PullRequestEvent: 'Pull request on',
    IssuesEvent: 'Issue on', IssueCommentEvent: 'Commented on',
    CreateEvent: 'Created in', DeleteEvent: 'Deleted in',
    WatchEvent: 'Starred', ForkEvent: 'Forked', ReleaseEvent: 'Released in',
  } as Record<string, string>,
}

const fr: typeof en = {
  username: 'Pseudo GitHub', search: 'Chercher',
  repositories: 'dépôts', followers: 'abonnés',
  reposTitle: 'Dépôts', other: 'Autre', loading: 'Chargement...',
  languages: 'Langages (nombre de dépôts)',
  commits: 'Commits indexés', prs: 'Pull requests', merged: 'PR fusionnées',
  statsError: 'Statistiques indisponibles', updatedAt: 'Relevé à',
  perDay: 'Événements par jour (UTC), 100 derniers au maximum',
  events: 'Événements', eventCount: 'événements',
  recent: 'Activité récente', activityError: 'Activité indisponible',
  noActivity: 'Aucune activité récente', less: 'Réduire', more: 'Voir plus →',
  errors: {
    notFound: 'Utilisateur introuvable', limit: 'Limite GitHub atteinte, réessaie plus tard',
    github: 'Erreur GitHub', unknown: 'Erreur inconnue',
  },
  actions: {
    PushEvent: 'Push sur', PullRequestEvent: 'Pull request sur',
    IssuesEvent: 'Issue sur', IssueCommentEvent: 'Commentaire sur',
    CreateEvent: 'Création sur', DeleteEvent: 'Suppression sur',
    WatchEvent: 'Étoile ajoutée à', ForkEvent: 'Fork de', ReleaseEvent: 'Version publiée sur',
  },
}

export const messages = { en, fr }
