import { defineText } from '../shared/i18n'

export const text = defineText(
  {
    home: {
      title: 'Search developers', compareTitle: 'Compare developers',
      compareText: 'Put two GitHub profiles side by side: followers, stars, languages and activity.',
    },
    news: { badge: 'New', dismiss: 'Dismiss' },
    username: 'GitHub username', search: 'Search',
  },
  {
    home: {
      title: 'Chercher un développeur', compareTitle: 'Comparer des développeurs',
      compareText: 'Mets deux profils GitHub côte à côte : abonnés, étoiles, langages et activité.',
    },
    news: { badge: 'Nouveau', dismiss: 'Masquer' },
    username: 'Pseudo GitHub', search: 'Chercher',
  },
)
