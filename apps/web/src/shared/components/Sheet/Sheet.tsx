import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Sheet.module.css'

type SheetProps = {
  open: boolean
  title: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

export function Sheet({ open, title, closeLabel, onClose, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && dialog !== null && !dialog.open) dialog.showModal()
  }, [open])

  if (!open) return null

  return (
    <dialog ref={dialogRef} className={styles.sheet} aria-labelledby={titleId} onClose={onClose}>
      <button type="button" className={styles.scrim} aria-label={closeLabel} onClick={onClose} />
      <div className={styles.panel}>
        <div className={styles.grabber} aria-hidden="true" />
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
