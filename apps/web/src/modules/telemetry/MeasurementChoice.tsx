import { useSyncExternalStore } from 'react'
import { useI18n } from '../../shared/i18n'
import { isOptedOut, onOptOutChange, setOptedOut } from './anonymous'
import { text } from './text'
import './telemetry.css'

// The way to refuse the anonymous measuring. It sits in the privacy policy, where the measuring is explained.
export default function MeasurementChoice() {
  const { t } = useI18n(text)
  const on = !useSyncExternalStore(onOptOutChange, isOptedOut)

  return (
    <section className="card measure">
      <div className="measure-text">
        <h2>{t.title}</h2>
        <p className="muted">{t.description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={t.label}
        className="measure-switch"
        onClick={() => setOptedOut(on)}
      >
        <span className="measure-state">{on ? t.on : t.off}</span>
        <span className="measure-track" aria-hidden="true"><span className="measure-thumb" /></span>
      </button>
    </section>
  )
}
