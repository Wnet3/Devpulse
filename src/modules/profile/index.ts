import { github } from '../../shared/github'
import type { User } from './types'

export type { User }
export { default as ProfileCard } from './ProfileCard'
export const fetchUser = (login: string) =>
  github<User>(`/users/${encodeURIComponent(login)}`)
