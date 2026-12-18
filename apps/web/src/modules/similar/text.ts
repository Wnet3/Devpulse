import { defineText } from '../../shared/i18n'

export const text = defineText(
  {
    find: 'Find similar developers', title: 'Similar developers', projects: 'Matching projects',
    note: 'The score is a ranking index, not a measure of skill or compatibility.',
    hide: 'Hide', show: 'Show', compare: 'Compare',
    none: 'No similar developer found', error: 'Suggestions unavailable, try again in a minute',
    noData: 'Not enough public data for suggestions',
  },
  {
    find: 'Trouver des développeurs similaires', title: 'Développeurs similaires', projects: 'Projets similaires',
    note: 'Le score est un indice de classement, pas une mesure de talent ou de compatibilité.',
    hide: 'Réduire', show: 'Afficher', compare: 'Comparer',
    none: 'Aucun développeur similaire trouvé', error: 'Suggestions indisponibles, réessaie dans une minute',
    noData: 'Pas assez de données publiques pour des suggestions',
  },
)
