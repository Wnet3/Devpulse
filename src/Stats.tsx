import { useEffect, useState } from 'react'

const names = ['Commits indexés', 'Pull requests', 'PR fusionnées']
const format = new Intl.NumberFormat('fr-FR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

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

  if (failed)
    return <p className="mt-6 text-red-600">Statistiques indisponibles</p>

  return (
    <section className="mt-6">
      <div className="grid grid-cols-3 gap-2 text-center">
        {names.map((name, i) => (
          <div key={name} className="rounded border p-2">
            <p className="text-xl font-bold">
              {data ? format.format(data.values[i]) : '...'}
            </p>
            <p className="text-xs">{name}</p>
          </div>
        ))}
      </div>
      {data && (
        <p className="mt-1 text-xs text-gray-500">
          Relevé à{' '}
          {new Date(data.at).toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      )}
    </section>
  )
}
