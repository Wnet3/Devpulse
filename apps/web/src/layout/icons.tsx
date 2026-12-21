import type { ReactNode } from 'react'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export const MenuIcon = () => <Icon><path d="M4 6h16M4 12h16M4 18h16" /></Icon>
export const CloseIcon = () => <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
export const HomeIcon = () => <Icon><path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" /></Icon>
export const CompareIcon = () => <Icon><path d="M4 8h15l-4-4M20 16H5l4 4" /></Icon>
export const DiscoverIcon = () => <Icon><path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.9M15.5 3.2a3.5 3.5 0 0 1 0 6.6" /></Icon>
