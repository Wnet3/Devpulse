import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useI18n } from '../../shared/i18n'
import { paths } from '../../shared/router'
import { getAccessToken } from '../auth'
import { grantConsent, track } from '../telemetry'
import type { JoinStep } from '../telemetry'
import { ApiError, leaveDirectory, saveMine } from './api'
import type { Options, Profile } from './api'
import Chips from './Chips'
import { cleanTopic, emptyForm, known, problems, toBody, toForm, toggle } from './form'
import type { Form, Problem } from './form'
import GithubPanel from './GithubPanel'
import { text } from './text'

type Status = 'idle' | 'saving' | 'saved' | 'network' | 'invalid' | 'auth' | 'server'

function failure(error: unknown): Status {
  if (!(error instanceof ApiError)) return 'server'
  if (error.status === 0) return 'network'
  if (error.status === 400) return 'invalid'
  if (error.status === 401) return 'auth'
  return 'server'
}

type Props = { options: Options; profile: Profile | null; onSaved: (profile: Profile) => void; onLeft: () => void }

// Joining and editing are the same form: joining also asks to accept the terms
export default function JoinForm({ options, profile, onSaved, onLeft }: Props) {
  const { t } = useI18n(text)
  const joining = profile === null
  const [form, setForm] = useState<Form>(() =>
    profile
      ? { ...toForm(profile), seeking: known(profile.seeking, options.seeking) }
      : emptyForm(),
  )
  const [topic, setTopic] = useState('')
  const [tried, setTried] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [confirmLeave, setConfirmLeave] = useState(false)
  const { limits } = options

  // Where people stop in the join form: each step is counted once, the first time it is touched
  const steps = useRef(new Set<JoinStep>())
  const step = (name: JoinStep) => {
    if (!joining || steps.current.has(name)) return
    steps.current.add(name)
    track({ name: 'join_step', props: { step: name } })
  }
  useEffect(() => step('started'), [])

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setStatus('idle')
    const touched: Partial<Record<keyof Form, JoinStep>> = {
      seeking: 'seeking', vibe: 'vibe', level: 'level', availability: 'availability', topics: 'topics',
      bio: 'bio', offer: 'offer', visible: 'visibility', acceptTerms: 'consent',
    }
    const name = touched[key]
    if (name) step(name)
  }
  const missing = problems(form, joining)
  const show = (problem: Problem) => (tried && missing.includes(problem) ? t.problems[problem] : undefined)

  function addTopic() {
    const clean = cleanTopic(topic, limits.topicLength)
    if (!clean || form.topics.length >= limits.topics) return
    if (!form.topics.includes(clean)) set('topics', [...form.topics, clean])
    setTopic('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (missing.length > 0) return step('blocked')
    step('submitted')
    setStatus('saving')
    try {
      const token = await getAccessToken()
      if (!token) return setStatus('auth')
      onSaved(await saveMine(token, toBody(form, joining)))
      // Joining is accepting the terms and the privacy policy, which include measuring the use of the site
      if (joining) {
        grantConsent()
        step('joined')
      }
      setForm((current) => ({ ...current, acceptTerms: false }))
      setStatus('saved')
    } catch (error) {
      step('failed')
      setStatus(failure(error))
    }
  }

  async function leave() {
    setStatus('saving')
    try {
      const token = await getAccessToken()
      if (!token) return setStatus('auth')
      await leaveDirectory(token)
      onLeft()
    } catch (error) {
      setConfirmLeave(false)
      setStatus(failure(error))
    }
  }

  // Suggested topics first, then the ones the person wrote
  const topicValues = [...options.suggestedTopics, ...form.topics.filter((item) => !options.suggestedTopics.includes(item))]
  const busy = status === 'saving'

  return (
    <>
      <form className="card dc-form" onSubmit={submit} noValidate>
        <Chips
          label={t.seeking}
          values={options.seeking}
          names={t.seekingValues}
          selected={form.seeking}
          onToggle={(value) => set('seeking', toggle(form.seeking, value))}
          problem={show('seeking')}
        />
        <Chips label={t.vibe} values={options.vibes} names={t.vibes} selected={[form.vibe]} onToggle={(value) => set('vibe', value)} />
        <Chips
          label={t.level}
          values={options.levels}
          names={t.levels}
          selected={[form.level]}
          onToggle={(value) => set('level', value)}
          problem={show('level')}
        />
        <Chips
          label={t.availability}
          values={options.availabilities}
          names={t.availabilities}
          selected={[form.availability]}
          onToggle={(value) => set('availability', value)}
          problem={show('availability')}
        />
        <Chips
          label={t.topics}
          hint={`${t.upTo} ${limits.topics}`}
          values={topicValues}
          names={t.topicNames}
          selected={form.topics}
          onToggle={(value) => set('topics', toggle(form.topics, value, limits.topics))}
        />
        <div className="dc-row">
          <input
            className="dc-field"
            aria-label={t.addTopic}
            placeholder={t.addTopic}
            maxLength={limits.topicLength}
            autoCapitalize="none"
            autoCorrect="off"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addTopic()
              }
            }}
          />
          <button type="button" className="btn dc-small" onClick={addTopic} disabled={form.topics.length >= limits.topics}>
            {t.add}
          </button>
        </div>

        <label className="dc-group">
          <span className="dc-label">
            {t.bio}
            <span className="muted dc-count">{form.bio.length}/{limits.bio}</span>
          </span>
          <textarea className="dc-field" rows={3} maxLength={limits.bio} value={form.bio} onChange={(event) => set('bio', event.target.value)} />
        </label>
        <label className="dc-group">
          <span className="dc-label">
            {t.offer}
            <span className="muted dc-count">{form.offer.length}/{limits.offer}</span>
          </span>
          <input
            className="dc-field"
            placeholder={t.optional}
            maxLength={limits.offer}
            value={form.offer}
            onChange={(event) => set('offer', event.target.value)}
          />
        </label>

        <label className="dc-check">
          <input type="checkbox" checked={form.visible} onChange={(event) => set('visible', event.target.checked)} />
          {t.visible}
        </label>

        {joining && (
          <div className="dc-group">
            <label className="dc-check">
              <input type="checkbox" checked={form.acceptTerms} onChange={(event) => set('acceptTerms', event.target.checked)} />
              <span>
                {t.consent.before}
                <a className="link" href={paths.terms} target="_blank" rel="noopener">{t.consent.terms}</a>
                {t.consent.and}
                <a className="link" href={paths.privacy} target="_blank" rel="noopener">{t.consent.privacy}</a>
              </span>
            </label>
            {show('terms') && <p className="dc-error">{show('terms')}</p>}
          </div>
        )}

        <div className="dc-actions">
          <button className="primary dc-button" disabled={busy}>
            {busy ? t.saving : joining ? t.join : t.save}
          </button>
          {status === 'saved' && <span className="muted text-sm" role="status">{t.saved}</span>}
          {(status === 'network' || status === 'invalid' || status === 'auth' || status === 'server') && (
            <span className="dc-error" role="alert">{t.errors[status]}</span>
          )}
        </div>
      </form>

      {profile && <GithubPanel snapshot={profile.github} />}

      {profile && (
        <div className="dc-leave">
          {confirmLeave ? (
            <>
              <p className="text-sm">{t.leaveConfirm}</p>
              <div className="dc-actions">
                <button className="btn dc-small" onClick={() => setConfirmLeave(false)} disabled={busy}>{t.cancel}</button>
                <button className="dc-danger dc-small" onClick={leave} disabled={busy}>{t.leaveYes}</button>
              </div>
            </>
          ) : (
            <button className="muted text-sm" onClick={() => setConfirmLeave(true)}>{t.leave}</button>
          )}
        </div>
      )}
    </>
  )
}
