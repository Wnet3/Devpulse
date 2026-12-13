export async function github<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`)
  if (res.status === 404) throw new Error('Utilisateur introuvable')
  if (res.status === 403 || res.status === 429)
    throw new Error('Limite GitHub atteinte, réessaie plus tard')
  if (!res.ok) throw new Error('Erreur GitHub')
  return res.json() as Promise<T>
}
