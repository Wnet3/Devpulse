export type Repo = {
  id: number
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  topics?: string[]
  fork?: boolean
}
