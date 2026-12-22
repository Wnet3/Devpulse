import { useState } from 'react'
import { useI18n } from '../../shared/i18n'
import Chips from './Chips'
import { cleanLanguage, hiddenCount, maxPerFilter, wants } from './filters'
import type { Filters, Want } from './filters'
import { toggle } from './form'
import { text } from './text'

type Props = { filters: Filters; onChange: (filters: Filters) => void }

// Who you want to meet, always visible; the finer filters behind a button
export default function FilterBar({ filters, onChange }: Props) {
  const { t } = useI18n(text)
  const [open, setOpen] = useState(false)
  const [language, setLanguage] = useState('')
  const count = hiddenCount(filters)

  const flip = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: toggle(filters[key], value, maxPerFilter) })

  function addLanguage() {
    const clean = cleanLanguage(language)
    if (!clean) return
    if (!filters.languages.includes(clean)) flip('languages', clean)
    setLanguage('')
  }

  return (
    <div className="dc-filterbar">
      <p className="text-sm font-semibold">{t.directory.want}</p>
      <div className="dc-chips">
        {wants.map((want: Want) => (
          <button
            type="button"
            key={want}
            className="dc-chip"
            aria-pressed={filters.want.includes(want)}
            data-track={`discover-want-${want}`}
            onClick={() => flip('want', want)}
          >
            {t.directory.wants[want]}
          </button>
        ))}
        <button type="button" className="dc-chip dc-more" aria-expanded={open} data-track="discover-filters" onClick={() => setOpen(!open)}>
          {t.directory.filters}{count > 0 && ` (${count})`}
        </button>
      </div>

      {open && (
        <div className="card dc-filters">
          <Chips label={t.level} values={Object.keys(t.levels)} names={t.levels} selected={filters.level} onToggle={(value) => flip('level', value)} />
          <Chips
            label={t.availability}
            values={Object.keys(t.availabilities)}
            names={t.availabilities}
            selected={filters.availability}
            onToggle={(value) => flip('availability', value)}
          />
          <Chips label={t.topics} values={Object.keys(t.topicNames)} names={t.topicNames} selected={filters.topics} onToggle={(value) => flip('topics', value)} />
          <div className="dc-group">
            <span className="dc-label">{t.directory.languages}</span>
            {filters.languages.length > 0 && (
              <div className="dc-chips">
                {filters.languages.map((item) => (
                  <button type="button" key={item} className="dc-chip" aria-pressed aria-label={`${t.directory.remove} ${item}`} onClick={() => flip('languages', item)}>
                    {item} ×
                  </button>
                ))}
              </div>
            )}
            <form
              className="dc-row"
              onSubmit={(event) => {
                event.preventDefault()
                addLanguage()
              }}
            >
              <input
                className="dc-field"
                aria-label={t.directory.addLanguage}
                placeholder={t.directory.addLanguage}
                maxLength={60}
                autoCapitalize="none"
                autoCorrect="off"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
              />
              <button className="btn dc-small">{t.add}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
