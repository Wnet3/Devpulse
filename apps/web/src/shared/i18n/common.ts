import { defineText } from './text'

// Texts used by several modules. Everything else lives in the module that shows it.
export const common = defineText(
  {
    loading: 'Loading...', more: 'Show more →', less: 'Show less',
    errors: {
      notFound: 'User not found', limit: 'GitHub limit reached, try again later',
      github: 'GitHub error', unknown: 'Unknown error',
    },
  },
  {
    loading: 'Chargement...', more: 'Voir plus →', less: 'Réduire',
    errors: {
      notFound: 'Utilisateur introuvable', limit: 'Limite GitHub atteinte, réessaie plus tard',
      github: 'Erreur GitHub', unknown: 'Erreur inconnue',
    },
  },
)
