import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { FoamEdge } from '../Foam/FoamEdge'
import { IconButton } from '../IconButton/IconButton'
import styles from './Sheet.module.css'

type SheetProps = {
  readonly open: boolean
  readonly title: string
  readonly closeLabel: string
  readonly onClose: () => void
  readonly footer?: ReactNode
  readonly children: ReactNode
}

export function Sheet({ open, title, closeLabel, onClose, footer, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    if (open && !dialog.open) {
      dialog.showModal()
      titleRef.current?.focus()
    }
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
            tabIndex={-1}
            aria-hidden="true"
            onClick={onClose}
          />
          <div className={styles.panel} data-surface="light">
            <FoamEdge />
            <div className={styles.header}>
              <h2 ref={titleRef} id={titleId} tabIndex={-1} className={styles.title}>
                {title}
              </h2>
              <IconButton icon={X} ariaLabel={closeLabel} variant="highlighted" onClick={onClose} />
            </div>
            <div className={styles.content}>{children}</div>
            {footer !== undefined && <div className={styles.footer}>{footer}</div>}
          </div>
        </>
      )}
    </dialog>
  )
}
