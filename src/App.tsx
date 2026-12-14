import Header from './layout/Header'
import Sidebar from './layout/Sidebar'
import { useSidebar } from './layout/useSidebar'
import { resolve } from './routes'
import { useLocation } from './shared/router'
import './layout/layout.css'

export default function App() {
  const { path, id } = useLocation()
  const { route, params } = resolve(path)
  const sidebar = useSidebar()

  return (
    <>
      <Header path={path} collapsed={sidebar.collapsed} onToggleSidebar={sidebar.toggle} />
      <div className="frame">
        <Sidebar path={path} collapsed={sidebar.collapsed} />
        <main className="page">
          <route.Page key={route.keepFor?.(params) ?? id} params={params} />
        </main>
      </div>
    </>
  )
}
