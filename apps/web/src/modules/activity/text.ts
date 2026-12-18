import { defineText } from '../../shared/i18n'

export const text = defineText(
  {
    perDay: 'Events per day (UTC), last 100 at most', events: 'Events', eventCount: 'events',
    recent: 'Recent activity', activityError: 'Activity unavailable', noActivity: 'No recent activity',
    actions: {
      PushEvent: 'Pushed to', PullRequestEvent: 'Pull request on',
      IssuesEvent: 'Issue on', IssueCommentEvent: 'Commented on',
      CreateEvent: 'Created in', DeleteEvent: 'Deleted in',
      WatchEvent: 'Starred', ForkEvent: 'Forked', ReleaseEvent: 'Released in',
    } as Record<string, string>,
  },
  {
    perDay: 'Événements par jour (UTC), 100 derniers au maximum', events: 'Événements', eventCount: 'événements',
    recent: 'Activité récente', activityError: 'Activité indisponible', noActivity: 'Aucune activité récente',
    actions: {
      PushEvent: 'Push sur', PullRequestEvent: 'Pull request sur',
      IssuesEvent: 'Issue sur', IssueCommentEvent: 'Commentaire sur',
      CreateEvent: 'Création sur', DeleteEvent: 'Suppression sur',
      WatchEvent: 'Étoile ajoutée à', ForkEvent: 'Fork de', ReleaseEvent: 'Version publiée sur',
    },
  },
)
