import { useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { paths } from '../../shared/router'
import { grantConsent, revokeConsent, track } from '../telemetry'
import { signInWithGitHub } from './api'
import { text } from './text'

// The only way to sign in: what we receive, the terms to accept, then the button.
// The button stays off until the box is ticked, so nothing is collected before the person agrees.
export default function SignInPanel() {
  const { t } = useI18n(text)
  const [accepted, setAccepted] = useState(false)

  // Ticking the box is the agreement: from then on the use of the site is measured. Unticking withdraws it.
  function accept(checked: boolean) {
    setAccepted(checked)
    if (!checked) return revokeConsent()
    grantConsent()
    track({ name: 'signin_panel', props: { action: 'accepted' } })
  }

  function signIn() {
    track({ name: 'signin_panel', props: { action: 'clicked' } })
    void signInWithGitHub()
  }

  return (
    <div className="signin">
      <p className="signin-summary">{t.summary}</p>
      <label className="signin-check">
        <input type="checkbox" checked={accepted} onChange={(event) => accept(event.target.checked)} />
        <span>
          {t.accept.before}
          <a className="link" href={paths.terms} target="_blank" rel="noopener">{t.accept.terms}</a>
          {t.accept.and}
          <a className="link" href={paths.privacy} target="_blank" rel="noopener">{t.accept.privacy}</a>
        </span>
      </label>
      <button className="primary signin-button" disabled={!accepted} onClick={signIn}>
        {t.signInGitHub}
      </button>
    </div>
  )
}
