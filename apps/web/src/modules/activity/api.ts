import { github } from '../../shared/github'

export type GitHubEvent = { id: string; type: string; repo: { name: string }; created_at: string }

export const fetchEvents = (login: string) =>
  github<GitHubEvent[]>(`/users/${encodeURIComponent(login)}/events/public?per_page=100`)
