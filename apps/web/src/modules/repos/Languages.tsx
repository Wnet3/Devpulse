import { lazy, Suspense } from 'react'
import { useI18n } from '../../shared/i18n'
import type { Repo } from './types'

const LanguageChart = lazy(() => import('./LanguageChart'))

export default function Languages({ repos }: { repos: Repo[] }) {
  const { t } = useI18n()
  return (
    <Suspense fallback={<p className="muted mt-4">{t.loading}</p>}>
      <LanguageChart repos={repos} />
    </Suspense>
  )
}
