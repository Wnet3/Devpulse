import { useI18n } from '../shared/i18n'
import NavLinks from './NavLinks'

export default function Sidebar({ path, collapsed }: { path: string; collapsed: boolean }) {
  const { t } = useI18n()

  return (
    <nav className={collapsed ? 'sidebar collapsed' : 'sidebar'} aria-label={t.nav.menu}>
      <NavLinks path={path} />
    </nav>
  )
}
