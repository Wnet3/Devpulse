import { useState } from 'react'
import { useI18n } from '../shared/i18n'
import { paths } from '../shared/router'
import type { User } from '../modules/profile'
import type { Repo } from '../modules/repos'
import { tabs } from './profileTabs'

type Props = { slug: string; user: User; repos: Repo[] }

export default function TabPanels({ slug, user, repos }: Props) {
  const { lang, locale } = useI18n()
  const current = tabs.find((tab) => tab.slug === slug) ?? tabs[0]
  const [visited, setVisited] = useState([current.slug])
  if (!visited.includes(current.slug)) setVisited([...visited, current.slug])

  return (
    <>
      <nav className="tabs">
        {tabs.map((tab) => (
          <a
            key={tab.slug}
            className="tab"
            href={paths.profile(user.login, tab.slug)}
            aria-current={tab === current ? 'page' : undefined}
          >
            {tab.label[lang]}
            {tab.count && <span className="counter">{tab.count({ user, repos }).toLocaleString(locale)}</span>}
          </a>
        ))}
      </nav>
      {/* A visited tab stays mounted, so coming back to it does not fetch again */}
      {tabs.map((tab) =>
        visited.includes(tab.slug) ? (
          <div key={tab.slug} hidden={tab !== current}>
            {tab.render({ user, repos })}
          </div>
        ) : null,
      )}
    </>
  )
}
