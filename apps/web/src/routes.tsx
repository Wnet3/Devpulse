import type { ComponentType } from 'react'
import { Compare } from './modules/compare'
import { Discover, apiEnabled } from './modules/discover'
import { Privacy, Terms } from './modules/legal'
import { paths } from './shared/router'
import { CompareIcon, DiscoverIcon, HomeIcon } from './layout/icons'
import Home from './pages/Home'
import Profile from './pages/Profile'
import type { Label } from './shared/i18n'

type Route = {
  match: RegExp
  Page: ComponentType<{ params: string[] }>
  // Pages with the same key stay mounted from one address to the next
  keepFor?: (params: string[]) => string
  // Present when the page appears in the menu
  menu?: { path: string; label: Label; Icon: ComponentType }
}

// The single list of pages. A new big module is one entry here.
export const routes: Route[] = [
  { match: /^\/$/, Page: Home, menu: { path: paths.home, label: { en: 'Home', fr: 'Accueil' }, Icon: HomeIcon } },
  { match: /^\/compare\/?$/, Page: Compare, menu: { path: paths.compare, label: { en: 'Compare', fr: 'Comparer' }, Icon: CompareIcon } },
  // In the menu only when the site knows the address of the API
  {
    match: /^\/discover(?:\/(profile))?\/?$/,
    Page: Discover,
    menu: apiEnabled ? { path: paths.discover, label: { en: 'Discover', fr: 'Découvrir' }, Icon: DiscoverIcon } : undefined,
  },
  { match: /^\/terms\/?$/, Page: Terms },
  { match: /^\/privacy\/?$/, Page: Privacy },
  // Changing tab must not reload the profile
  { match: /^\/u\/([^/]+)(?:\/([^/]+))?\/?$/, Page: Profile, keepFor: ([login]) => `profile:${login}` },
]

export function resolve(path: string) {
  for (const route of routes) {
    const found = path.match(route.match)
    if (found) return { route, params: found.slice(1).map((value) => decode(value ?? '')) }
  }
  return { route: routes[0], params: [] }
}

function decode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
