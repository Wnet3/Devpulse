const en = {
  nav: { home: 'Home', menu: 'Menu', close: 'Close', sidebar: 'Toggle sidebar' },
  home: {
    title: 'Search developers', compareTitle: 'Compare developers',
    compareText: 'Put two GitHub profiles side by side: followers, stars, languages and activity.',
  },
  news: { badge: 'New', dismiss: 'Dismiss' },
  tabs: { overview: 'Overview', activity: 'Activity', similar: 'Similar' },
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
  compare: {
    tab: 'Compare', first: 'First username', second: 'Second username',
    go: 'Compare', swap: 'Swap', share: 'Copy link', copied: 'Link copied',
    stars: 'Stars received', both: 'Languages in common', only: 'Only',
    activity: 'Activity side by side', period: 'Public events, same period for both (UTC)',
    note: 'A snapshot, not a ranking of skill. Stars: up to 100 recently updated repositories.',
  },
  similar: {
    find: 'Find similar developers', note: 'The score is a ranking index, not a measure of skill or compatibility.', hide: 'Hide', show: 'Show', title: 'Similar developers', projects: 'Matching projects',
    none: 'No similar developer found', error: 'Suggestions unavailable, try again in a minute',
    noData: 'Not enough public data for suggestions', compare: 'Compare',
    weak: 'No project theme found: based on languages only.',
  },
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
  nav: { home: 'Accueil', menu: 'Menu', close: 'Fermer', sidebar: 'Réduire ou agrandir le menu' },
  home: {
    title: 'Chercher un développeur', compareTitle: 'Comparer des développeurs',
    compareText: 'Mets deux profils GitHub côte à côte : abonnés, étoiles, langages et activité.',
  },
  news: { badge: 'Nouveau', dismiss: 'Masquer' },
  tabs: { overview: 'Aperçu', activity: 'Activité', similar: 'Similaires' },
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
  compare: {
    tab: 'Comparer', first: 'Premier pseudo', second: 'Second pseudo',
    go: 'Comparer', swap: 'Inverser', share: 'Copier le lien', copied: 'Lien copié',
    stars: 'Étoiles reçues', both: 'Langages en commun', only: 'Seulement',
    activity: 'Activité côte à côte', period: 'Événements publics, même période pour les deux (UTC)',
    note: 'Un instantané, pas un classement de talent. Étoiles : 100 dépôts récents au maximum.',
  },
  similar: {
    find: 'Trouver des développeurs similaires', note: 'Le score est un indice de classement, pas une mesure de talent ou de compatibilité.', hide: 'Réduire', show: 'Afficher', title: 'Développeurs similaires', projects: 'Projets similaires',
    none: 'Aucun développeur similaire trouvé', error: 'Suggestions indisponibles, réessaie dans une minute',
    noData: 'Pas assez de données publiques pour des suggestions', compare: 'Comparer',
    weak: 'Aucun thème de projet trouvé : basé sur les langages seulement.',
  },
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
