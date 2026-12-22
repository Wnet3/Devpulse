import { routes } from '../routes'
import { useI18n } from '../shared/i18n'

// The menu entries, shared by the sidebar (computer) and the drawer (phone)
export default function NavLinks({ path, onSelect }: { path: string; onSelect?: () => void }) {
  const { lang } = useI18n()

  return routes.map(({ menu }) =>
    menu ? (
      <a
        key={menu.path}
        className="nav-link"
        href={menu.path}
        title={menu.label[lang]}
        data-track={`nav-${menu.path.replace(/^\//, '') || 'home'}`}
        // A page inside a section keeps its entry marked
        aria-current={path === menu.path || (menu.path !== '/' && path.startsWith(`${menu.path}/`)) ? 'page' : undefined}
        onClick={onSelect}
      >
        <menu.Icon />
        <span className="nav-label">{menu.label[lang]}</span>
      </a>
    ) : null,
  )
}
