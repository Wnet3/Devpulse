export async function github<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`)
  if (res.status === 404) throw new Error('notFound')
  if (res.status === 403 || res.status === 429) throw new Error('limit')
  if (!res.ok) throw new Error('github')
  return res.json() as Promise<T>
}
