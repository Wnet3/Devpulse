import { useState } from 'react'
import { readStored, writeStored } from '../shared/storage'

export function useSidebar() {
  const [collapsed, setCollapsed] = useState(() => readStored('sidebar') === 'collapsed')

  function toggle() {
    writeStored('sidebar', collapsed ? 'open' : 'collapsed')
    setCollapsed(!collapsed)
  }

  return { collapsed, toggle }
}
