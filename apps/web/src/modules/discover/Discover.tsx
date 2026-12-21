import { useEffect, useState } from 'react'
import { useI18n } from '../../shared/i18n'
import { SignInPanel, authEnabled, getAccessToken, useAccount } from '../auth'
import { apiEnabled, fetchMine, fetchOptions } from './api'
import type { Options, Profile } from './api'
import JoinForm from './JoinForm'
import { text } from './text'
import './discover.css'

type Loaded = { options: Options; profile: Profile | null }

// Your own profile: join, edit, leave. The directory itself comes next to it.
function Mine() {
  const { t, common } = useI18n(text)
  const [data, setData] = useState<Loaded | 'failed' | null>(null)
  const [attempt, setAttempt] = useState(0)
  // Changes when the person leaves, so the form starts again empty
  const [fresh, setFresh] = useState(0)

  useEffect(() => {
    let cancelled = false
    setData(null)
    ;(async () => {
      try {
        const token = await getAccessToken()
        if (!token) throw new Error('signed out')
        const [options, profile] = await Promise.all([fetchOptions(), fetchMine(token)])
        if (!cancelled) setData({ options, profile })
      } catch {
        if (!cancelled) setData('failed')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [attempt])

  if (data === null) return <p className="muted text-sm">{common.loading}</p>
  if (data === 'failed') {
    return (
      <>
        <p className="text-sm">{t.loadError}</p>
        <button className="btn dc-small mt-3" onClick={() => setAttempt(attempt + 1)}>{t.retry}</button>
      </>
    )
  }

  return (
    <JoinForm
      key={fresh}
      options={data.options}
      profile={data.profile}
      onSaved={(profile) => setData({ ...data, profile })}
      onLeft={() => {
        setData({ ...data, profile: null })
        setFresh(fresh + 1)
      }}
    />
  )
}

export default function Discover() {
  const { t } = useI18n(text)
  const account = useAccount()

  let body
  if (!apiEnabled || !authEnabled) body = <p className="muted text-sm">{t.notAvailable}</p>
  else if (account === undefined) body = null
  else if (account === null) {
    body = (
      <>
        <p className="mb-3 text-sm">{t.signInText}</p>
        <SignInPanel />
      </>
    )
  } else body = <Mine key={account.id} />

  return (
    <div className="discover">
      <h1 className="dc-title">{t.title}</h1>
      {body}
    </div>
  )
}
