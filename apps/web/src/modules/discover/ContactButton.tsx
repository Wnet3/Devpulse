import { useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { navigate, paths } from '../../shared/router'
import { getAccessToken } from '../auth'
import { ApiError, contactPerson } from './api'
import { text } from './text'

type State =
  | { kind: 'idle' | 'busy' | 'failed' }
  | { kind: 'done'; url: string; remaining: number }
  | { kind: 'limit'; resetsAt: Date | null }

// "Contact": the server counts it and gives the GitHub page to open, in a new tab
export default function ContactButton({ login, signedIn }: { login: string; signedIn: boolean }) {
  const { t, locale } = useI18n(text)
  const [state, setState] = useState<State>({ kind: 'idle' })

  function signIn() {
    const menu = document.getElementById('signin-menu')
    if (menu?.showPopover) menu.showPopover()
    else navigate(paths.discoverProfile)
  }

  async function contact() {
    if (!signedIn) return signIn()
    // Opened during the click, before waiting for the server, or the browser blocks it
    const tab = window.open('', '_blank')
    if (tab) tab.opener = null
    setState({ kind: 'busy' })
    try {
      const token = await getAccessToken()
      if (!token) throw new ApiError(401)
      const { url, remaining } = await contactPerson(token, login)
      if (tab) tab.location.href = url
      setState({ kind: 'done', url, remaining })
    } catch (error) {
      tab?.close()
      if (error instanceof ApiError && error.status === 429) {
        const reset = error.details?.resetsAt
        setState({ kind: 'limit', resetsAt: typeof reset === 'string' ? new Date(reset) : null })
      } else setState({ kind: 'failed' })
    }
  }

  return (
    <div className="dc-contact">
      {state.kind === 'done' ? (
        <>
          <span className="muted text-xs" role="status">{state.remaining} {t.directory.left}</span>
          <a className="btn dc-small" href={state.url} target="_blank" rel="noopener">{t.directory.open}</a>
        </>
      ) : (
        <>
          {state.kind === 'failed' && <span className="dc-error" role="alert">{t.directory.contactError}</span>}
          {state.kind === 'limit' && (
            <span className="dc-error" role="alert">
              {t.directory.limit} {state.resetsAt?.toLocaleString(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button className="primary dc-small" data-track="discover-contact" onClick={contact} disabled={state.kind === 'busy' || state.kind === 'limit'}>
            {state.kind === 'busy' ? t.directory.opening : t.directory.contact}
          </button>
        </>
      )}
    </div>
  )
}
