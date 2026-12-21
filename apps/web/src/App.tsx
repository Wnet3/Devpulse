import { useEffect } from 'react'
import Footer from './layout/Footer'
import Header from './layout/Header'
import Sidebar from './layout/Sidebar'
import { useSidebar } from './layout/useSidebar'
import { trackPage } from './modules/telemetry'
import { resolve } from './routes'
import { useLocation } from './shared/router'
import './layout/layout.css'

export default function App() {
  const { path, id } = useLocation()
  const { route, params } = resolve(path)
  const sidebar = useSidebar()

  // Counts the page shown, when the person agreed to it
  useEffect(() => trackPage(path), [path])

  return (
    <>
      <Header path={path} collapsed={sidebar.collapsed} onToggleSidebar={sidebar.toggle} />
      <div className="frame">
        <Sidebar path={path} collapsed={sidebar.collapsed} />
        <main className="page">
          <route.Page key={route.keepFor?.(params) ?? id} params={params} />
        </main>
      </div>
      <Footer />
    </>
  )
}
