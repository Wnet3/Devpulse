import { useI18n } from '../shared/i18n'
import { text } from './text'
import { paths } from '../shared/router'
import Announcement from './Announcement'
import SearchForm from './SearchForm'
import './pages.css'

export default function Home() {
  const { t } = useI18n(text)

  return (
    <div className="home">
      <h1 className="hero">{t.home.title}</h1>
      <SearchForm />
      <Announcement id="compare" href={paths.compare} title={t.home.compareTitle} text={t.home.compareText} />
    </div>
  )
}
