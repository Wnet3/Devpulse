import { useEffect, useState } from 'react'
import { accountFrom } from './account'
import type { Account } from './account'
import { onSessionChange } from './api'

// undefined while the session is being read, null when signed out
export function useAccount(): Account | null | undefined {
  const [account, setAccount] = useState<Account | null | undefined>(undefined)
  useEffect(() => onSessionChange((session) => setAccount(accountFrom(session))), [])
  return account
}
