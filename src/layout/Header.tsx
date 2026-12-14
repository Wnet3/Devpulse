import { useState } from 'react'
import { setLang, useI18n } from '../shared/i18n'
import { paths } from '../shared/router'
import Menu from './Menu'
import { MenuIcon } from './icons'

type Props = { path: string; collapsed: boolean; onToggleSidebar: () => void }

export default function Header({ path, collapsed, onToggleSidebar }: Props) {
  const { lang, t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <header className="topbar">
      {/* The screen width decides which of the two buttons is shown */}
      <button className="square phone-only" aria-label={t.nav.menu} onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      <button className="square wide-only" aria-label={t.nav.sidebar} aria-expanded={!collapsed} onClick={onToggleSidebar}>
        <MenuIcon />
      </button>
      <a className="brand" href={paths.home}>DevPulse</a>
      <button className="square lang" onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}>
        {lang === 'en' ? 'FR' : 'EN'}
      </button>
      <Menu path={path} open={open} onClose={() => setOpen(false)} />
    </header>
  )
}
