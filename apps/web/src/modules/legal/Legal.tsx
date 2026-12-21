import { useI18n } from '../../shared/i18n'
import { MeasurementChoice } from '../telemetry'
import { text, termsVersion } from './text'
import './legal.css'

// One document: a title, then the sections in order
function Document({ which }: { which: 'terms' | 'privacy' }) {
  const { t } = useI18n(text)
  const doc = t[which]

  return (
    <article className="legal">
      <h1 className="legal-title">{doc.title}</h1>
      <p className="muted legal-meta">{t.version} {termsVersion}</p>
      {doc.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.items.length > 0 && (
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {which === 'privacy' && <MeasurementChoice />}
    </article>
  )
}

export const Terms = () => <Document which="terms" />
export const Privacy = () => <Document which="privacy" />
