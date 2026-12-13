import { useEffect, useState } from 'react'

const names = ['Commits indexés', 'Pull requests', 'PR fusionnées']
const format = new Intl.NumberFormat('fr-FR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

type Saved = { values: number[]; at: number }

export default function Stats({ login }: { login: string }) {
  const key = `stats2:${login}`
  const [saved, setSaved] = useState<Saved | null>(() =>
    JSON.parse(sessionStorage.getItem(key) ?? 'null'),
  )
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const old: Saved | null = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (old && Date.now() - old.at < 5 * 60 * 1000) return
    const api = 'https://api.github.com/search'
    const urls = [
      `${api}/commits?q=author:${login}&per_page=1`,
      `${api}/issues?q=author:${login}+type:pr&per_page=1`,
      `${api}/issues?q=author:${login}+type:pr+is:merged&per_page=1`,
    ]
    Promise.all(
      urls.map(async (url) => {
        const res = await fetch(url)
        if (!res.ok) throw new Error()
        return (await res.json()).total_count as number
      }),
    )
      .then((values) => {
        const fresh = { values, at: Date.now() }
        sessionStorage.setItem(key, JSON.stringify(fresh))
        setSaved(fresh)
      })
      .catch(() => setFailed(true))
  }, [key, login])

  if (failed && !saved)
    return (
      <p className="mt-6 text-red-600">
        Statistiques indisponibles, réessaie dans une minute
      </p>
    )

  return (
    <section className="mt-6">
      <div className="grid grid-cols-3 gap-2 text-center">
        {names.map((name, i) => (
          <div key={name} className="rounded border p-2">
            <p className="text-xl font-bold">
              {saved ? format.format(saved.values[i]) : '...'}
            </p>
            <p className="text-xs">{name}</p>
          </div>
        ))}
      </div>
      {saved && (
        <p className="mt-1 text-xs text-gray-500">
          Relevé à {new Date(saved.at).toLocaleTimeString('fr-FR').slice(0, 5)}
          {failed && ' · actualisation impossible'}
        </p>
      )}
    </section>
  )
}
