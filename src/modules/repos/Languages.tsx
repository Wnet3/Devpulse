import { lazy, Suspense } from 'react'
import type { Repo } from './types'

const LanguageChart = lazy(() => import('./LanguageChart'))

export default function Languages({ repos }: { repos: Repo[] }) {
  return (
    <Suspense fallback={<p className="muted mt-4">Chargement...</p>}>
      <LanguageChart repos={repos} />
    </Suspense>
  )
}
