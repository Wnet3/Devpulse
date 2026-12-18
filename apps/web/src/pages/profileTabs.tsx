import type { ReactNode } from 'react'
import { Activity } from '../modules/activity'
import type { User } from '../modules/profile'
import { Languages, RepoList } from '../modules/repos'
import type { Repo } from '../modules/repos'
import { Similar } from '../modules/similar'
import { Stats } from '../modules/stats'
import type { Messages } from '../shared/i18n'

type ProfileData = { user: User; repos: Repo[] }

type Tab = {
  // Last part of the address: /u/:login/:slug
  slug: string
  label: (t: Messages) => string
  count?: (data: ProfileData) => number
  render: (data: ProfileData) => ReactNode
}

// The single list of profile tabs. A new small module is one entry here.
export const tabs: Tab[] = [
  {
    slug: '',
    label: (t) => t.tabs.overview,
    render: ({ user, repos }) => (
      <>
        <Stats login={user.login} />
        <Languages repos={repos} />
      </>
    ),
  },
  { slug: 'activity', label: (t) => t.tabs.activity, render: ({ user }) => <Activity login={user.login} /> },
  {
    slug: 'repos',
    label: (t) => t.reposTitle,
    count: ({ user }) => user.public_repos,
    render: ({ repos }) => <RepoList repos={repos} />,
  },
  { slug: 'similar', label: (t) => t.tabs.similar, render: ({ user, repos }) => <Similar login={user.login} repos={repos} /> },
]
