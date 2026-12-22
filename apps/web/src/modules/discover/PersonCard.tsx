import { useI18n } from '../../shared/i18n'
import { paths } from '../../shared/router'
import type { Card } from './api'
import ContactButton from './ContactButton'
import { reasonLines } from './reasons'
import { text } from './text'

const shownLanguages = 3

type Props = { person: Card; signedIn: boolean; own: boolean }

export default function PersonCard({ person, signedIn, own }: Props) {
  const { t } = useI18n(text)
  const name = (names: Record<string, string>, value: string) => names[value] ?? value
  const languages = person.github?.languages.slice(0, shownLanguages) ?? []
  const pinned = person.github?.pinned[0]
  const reasons = person.compatibility ? reasonLines(person.compatibility.reasons, t.reasons, t.topicNames) : []

  return (
    <article className="card dc-person">
      <header className="dc-head">
        {person.avatar ? <img className="dc-avatar" src={person.avatar} alt="" loading="lazy" width="44" height="44" /> : <span className="dc-avatar" />}
        <div className="dc-who">
          <a className="dc-login" href={paths.profile(person.githubLogin)} data-track="discover-card-profile">@{person.githubLogin}</a>
          <span className="muted text-xs">{name(t.levels, person.level)} · {name(t.availabilities, person.availability)}</span>
        </div>
        {person.compatibility && <span className="dc-score">{person.compatibility.score}% {t.directory.match}</span>}
      </header>

      <p className="dc-seeking">
        <span className="muted">{t.directory.lookingFor}</span> {person.seeking.map((value) => name(t.seekingValues, value)).join(' · ')}
      </p>
      {person.bio && <p className="dc-text">{person.bio}</p>}
      {person.offer && (
        <p className="dc-text">
          <span className="muted">{t.directory.canBring}</span> {person.offer}
        </p>
      )}

      {(languages.length > 0 || person.topics.length > 0) && (
        <p className="dc-chips">
          {languages.map((language) => (
            <span key={language.name} className="dc-tag dc-tag-strong">{language.name}</span>
          ))}
          {person.topics.map((topic) => (
            <span key={topic} className="dc-tag">{name(t.topicNames, topic)}</span>
          ))}
        </p>
      )}

      {reasons.length > 0 && (
        <ul className="dc-reasons">
          {reasons.slice(0, 3).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}

      {pinned && (
        <a className="dc-pinned" href={pinned.url} target="_blank" rel="noopener">
          <b>{pinned.name}</b>
          {pinned.description && <span className="muted">{pinned.description}</span>}
        </a>
      )}

      <footer className="dc-foot">
        <a className="link text-sm" href={paths.profile(person.githubLogin)} data-track="discover-card-profile">{t.directory.analysis}</a>
        {!own && <ContactButton login={person.githubLogin} signedIn={signedIn} />}
      </footer>
    </article>
  )
}
