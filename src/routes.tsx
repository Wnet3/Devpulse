import type { ComponentType } from 'react'
import { Compare } from './modules/compare'
import { paths } from './shared/router'
import { CompareIcon, HomeIcon } from './layout/icons'
import Home from './pages/Home'
import Profile from './pages/Profile'
import type { Messages } from './shared/i18n'

type Route = {
  match: RegExp
  Page: ComponentType<{ param: string }>
  // Present when the page appears in the menu
  menu?: { path: string; label: (t: Messages) => string; Icon: ComponentType }
}

// The single list of pages. A new big module is one entry here.
export const routes: Route[] = [
  { match: /^\/$/, Page: Home, menu: { path: paths.home, label: (t) => t.nav.home, Icon: HomeIcon } },
  { match: /^\/compare\/?$/, Page: Compare, menu: { path: paths.compare, label: (t) => t.compare.tab, Icon: CompareIcon } },
  { match: /^\/u\/([^/]+)\/?$/, Page: Profile },
]

export function resolve(path: string) {
  for (const route of routes) {
    const found = path.match(route.match)
    if (found) return { route, param: decode(found[1] ?? '') }
  }
  return { route: routes[0], param: '' }
}

function decode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
