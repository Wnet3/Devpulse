import { useState } from 'react'
import { useI18n } from '../shared/i18n'
import { text } from './text'
import { navigate, paths } from '../shared/router'

export default function SearchForm({ initial = '' }: { initial?: string }) {
  const { t } = useI18n(text)
  const [name, setName] = useState(initial)

  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        const login = name.trim()
        if (login) navigate(paths.profile(login))
      }}
    >
      <input
        aria-label={t.username}
        placeholder={t.username}
        autoCapitalize="none"
        autoCorrect="off"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button data-track="search-profile">{t.search}</button>
    </form>
  )
}
