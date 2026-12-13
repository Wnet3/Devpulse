import type { User } from './types'

export default function ProfileCard({ user }: { user: User }) {
  return (
    <section className="card mt-4 flex items-center gap-4 p-4">
      <img className="h-16 w-16 rounded-full" src={user.avatar_url} alt="" />
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">{user.name ?? user.login}</h2>
        <p className="muted text-sm">{user.bio}</p>
        <p className="muted text-xs">
          {user.public_repos} dépôts · {user.followers} abonnés
        </p>
      </div>
    </section>
  )
}
