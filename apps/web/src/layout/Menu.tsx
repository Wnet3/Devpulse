import { useEffect, useRef } from 'react'
import { useI18n } from '../shared/i18n'
import { text } from './text'
import NavLinks from './NavLinks'
import { CloseIcon } from './icons'

type Props = { path: string; open: boolean; onClose: () => void }

export default function Menu({ path, open, onClose }: Props) {
  const { t } = useI18n(text)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  return (
    // A click on the dialog itself is a click on the dimmed area around the panel
    <dialog
      ref={dialog}
      className="drawer"
      aria-label={t.menu}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <nav className="drawer-panel">
        <div className="drawer-top">
          <span className="brand">DevPulse</span>
          <button className="icon-button" aria-label={t.close} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <NavLinks path={path} onSelect={onClose} />
      </nav>
    </dialog>
  )
}
