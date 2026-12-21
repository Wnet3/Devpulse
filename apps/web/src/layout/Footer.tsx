import { useI18n } from '../shared/i18n'
import { paths } from '../shared/router'
import { text } from './text'

// At the bottom of every page: where the terms and the privacy policy are
export default function Footer() {
  const { t } = useI18n(text)

  return (
    <footer className="site-footer muted">
      <a className="link" href={paths.terms} data-track="footer-terms">{t.terms}</a>
      <a className="link" href={paths.privacy} data-track="footer-privacy">{t.privacy}</a>
    </footer>
  )
}
