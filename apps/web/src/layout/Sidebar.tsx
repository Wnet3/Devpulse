import { useI18n } from '../shared/i18n'
import { text } from './text'
import NavLinks from './NavLinks'

export default function Sidebar({ path, collapsed }: { path: string; collapsed: boolean }) {
  const { t } = useI18n(text)

  return (
    <nav className={collapsed ? 'sidebar collapsed' : 'sidebar'} aria-label={t.menu}>
      <NavLinks path={path} />
    </nav>
  )
}
