import { useI18n } from '../../shared/i18n'
import { track } from '../telemetry'
import { authEnabled, signOut } from './api'
import SignInPanel from './SignInPanel'
import { text } from './text'
import { useAccount } from './useAccount'
import './auth.css'

export default function AuthButton() {
  const { t } = useI18n(text)
  const account = useAccount()

  // Not configured, or the session is still being read: show nothing rather than a flash
  if (!authEnabled || account === undefined) return null

  if (!account) {
    return (
      <>
        <button className="square" popoverTarget="signin-menu" data-track="signin-open">
          {t.signIn}
        </button>
        <div
          id="signin-menu"
          popover="auto"
          className="card signin-popover"
          onToggle={(event) => event.currentTarget.matches(':popover-open') && track({ name: 'signin_panel', props: { action: 'opened' } })}
        >
          <SignInPanel />
        </div>
      </>
    )
  }

  return (
    <>
      <button className="avatar-button" popoverTarget="account-menu" aria-label={t.account}>
        {account.avatar ? <img src={account.avatar} alt="" width={34} height={34} /> : account.login[0].toUpperCase()}
      </button>
      <div id="account-menu" popover="auto" className="card account-menu">
        <p className="account-name">@{account.login}</p>
        <button className="account-out" onClick={signOut}>
          {t.signOut}
        </button>
      </div>
    </>
  )
}
