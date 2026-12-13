import { useEffect, useState } from 'react'

const names = ['Commits indexés', 'Pull requests', 'PR fusionnées']
const format = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 })

export default function Stats({ login }: { login: string }) {
  const [data, setData] = useState<{ values: number[]; at: number } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch(`/api/stats?user=${login}`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(setData)
      .catch(() => setFailed(true))
  }, [login])

  if (failed) return <p className="card muted mt-4 p-4 text-sm">Statistiques indisponibles</p>

  return (
    <section className="card rows mt-4 text-center">
      <div className="cols grid grid-cols-3">
        {names.map((name, i) => (
          <div key={name} className="p-3">
            <p className="text-xl font-semibold">{data ? format.format(data.values[i]) : '...'}</p>
            <p className="muted text-xs">{name}</p>
          </div>
        ))}
      </div>
      {data && (
        <p className="muted p-2 text-xs">
          Relevé à{' '}
          {new Date(data.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}
    </section>
  )
}
