import { github } from '../../shared/github'
import type { Repo } from './types'

export type { Repo }
export { default as Languages } from './Languages'
export { default as RepoList } from './RepoList'
export const fetchRepos = (login: string) =>
  github<Repo[]>(`/users/${encodeURIComponent(login)}/repos?sort=updated&per_page=100`)
