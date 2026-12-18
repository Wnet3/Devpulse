import { useState } from 'react'
import { CloseIcon } from '../layout/icons'
import { useI18n } from '../shared/i18n'
import { text as texts } from './text'
import { readStored, writeStored } from '../shared/storage'

type Props = { id: string; href: string; title: string; text: string }

export default function Announcement({ id, href, title, text }: Props) {
  const { t } = useI18n(texts)
  // Remembers which announcements were closed; a new id shows again
  const [closed, setClosed] = useState(() => readStored(`closed:${id}`) !== null)

  function close() {
    setClosed(true)
    writeStored(`closed:${id}`, '1')
  }

  if (closed) return null

  return (
    <section className="card announce">
      <div className="announce-title">
        <a href={href}>{title}</a>
        <span className="badge">{t.news.badge}</span>
      </div>
      <p className="muted">{text}</p>
      <button className="icon-button announce-close" aria-label={t.news.dismiss} onClick={close}>
        <CloseIcon />
      </button>
    </section>
  )
}
