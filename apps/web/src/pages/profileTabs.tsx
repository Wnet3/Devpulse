import type { ReactNode } from 'react'
import { Activity } from '../modules/activity'
import type { User } from '../modules/profile'
import { Languages, RepoList } from '../modules/repos'
import type { Repo } from '../modules/repos'
import { Similar } from '../modules/similar'
import { Stats } from '../modules/stats'
import type { Label } from '../shared/i18n'

type ProfileData = { user: User; repos: Repo[] }

type Tab = {
  // Last part of the address: /u/:login/:slug
  slug: string
  label: Label
  count?: (data: ProfileData) => number
  render: (data: ProfileData) => ReactNode
}

// The single list of profile tabs. A new small module is one entry here.
export const tabs: Tab[] = [
  {
    slug: '',
    label: { en: 'Overview', fr: 'Aperçu' },
    render: ({ user, repos }) => (
      <>
        <Stats login={user.login} />
        <Languages repos={repos} />
      </>
    ),
  },
  { slug: 'activity', label: { en: 'Activity', fr: 'Activité' }, render: ({ user }) => <Activity login={user.login} /> },
  {
    slug: 'repos',
    label: { en: 'Repositories', fr: 'Dépôts' },
    count: ({ user }) => user.public_repos,
    render: ({ repos }) => <RepoList repos={repos} />,
  },
  { slug: 'similar', label: { en: 'Similar', fr: 'Similaires' }, render: ({ user, repos }) => <Similar login={user.login} repos={repos} /> },
]
