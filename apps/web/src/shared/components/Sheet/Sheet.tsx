import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Sheet.module.css'

type SheetProps = {
  readonly open: boolean
  readonly title: string
  readonly closeLabel: string
  readonly onClose: () => void
  readonly children: ReactNode
}

export function Sheet({ open, title, closeLabel, onClose, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const reportBrowserClose = () => {
    if (open) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.sheet}
      aria-labelledby={titleId}
      onClose={reportBrowserClose}
    >
      {open && (
        <>
          <button
            type="button"
            className={styles.scrim}
            aria-label={closeLabel}
            onClick={onClose}
          />
          <div className={styles.panel} data-surface="light">
            <div className={styles.grabber} aria-hidden="true" />
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            {children}
          </div>
        </>
      )}
    </dialog>
  )
}
