import { clsx } from 'clsx'
import { X } from 'lucide-react'
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { fittingWords } from '../../fittingWords'
import { FoamEdge } from '../Foam/FoamEdge'
import { IconButton } from '../IconButton/IconButton'
import styles from './Sheet.module.css'

export type SheetWindowProps = {
  readonly open: boolean
  readonly title: string
  readonly beside?: ReactNode
  readonly closeLabel: string
  readonly onClose: () => void
  readonly onClosed?: () => void
  readonly footer?: ReactNode
  readonly children: ReactNode
}

function onceStill(element: Element | null, act: () => void): () => void {
  let isCanceled = false
  const animations = element?.getAnimations() ?? []
  if (animations.length === 0) act()
  else {
    void Promise.allSettled(animations.map(({ finished }) => finished)).then(() => {
      if (!isCanceled) act()
    })
  }
  return () => {
    isCanceled = true
  }
}

const isMoving = (element: Element | null): boolean =>
  element?.getAnimations().some(({ playState }) => playState === 'running') === true

function useHeld<Value>(value: Value, isHeld: boolean): Value {
  const [held, setHeld] = useState(value)
  if (isHeld || held === value) return held
  setHeld(value)
  return value
}

export function SheetWindow({
  open,
  title,
  beside,
  closeLabel,
  onClose,
  onClosed,
  footer,
  children,
}: SheetWindowProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const [isFilled, setIsFilled] = useState(open)
  if (open && !isFilled) setIsFilled(true)
  const isLeaving = isFilled && !open
  const shownTitle = useHeld(title, isLeaving)
  const shownContent = useHeld(children, isLeaving)
  const shownFooter = useHeld(footer, isLeaving)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return undefined
    if (open) {
      if (!dialog.open) dialog.showModal()
      titleRef.current?.focus()
      return undefined
    }
    return onceStill(panelRef.current, () => {
      if (dialog.open) dialog.close()
      setIsFilled(false)
    })
  }, [open])

  const askBeforeBrowserClose = (event: SyntheticEvent) => {
    if (event.target !== event.currentTarget) return
    event.preventDefault()
    onClose()
  }

  const closeOnceOpen = () => {
    if (!isMoving(panelRef.current)) onClose()
  }

  const reportBrowserClose = () => {
    if (dialogRef.current?.open === true) return
    if (!open) {
      onClosed?.()
      return
    }
    flushSync(onClose)
    const dialog = dialogRef.current
    if (dialog?.hasAttribute('inert') === false) dialog.showModal()
  }

  return (
    <dialog
      ref={dialogRef}
      className={clsx(styles.sheet, isLeaving && styles.leaving)}
      aria-labelledby={titleId}
      inert={!open}
      onCancel={askBeforeBrowserClose}
      onClose={reportBrowserClose}
    >
      {isFilled && (
        <>
          <button
            type="button"
            className={styles.scrim}
            tabIndex={-1}
            aria-hidden="true"
            onClick={closeOnceOpen}
          />
          <div ref={panelRef} className={styles.panel} data-surface="light">
            <FoamEdge />
            <div className={styles.header}>
              <div className={styles.heading}>
                <h2
                  ref={titleRef}
                  id={titleId}
                  tabIndex={-1}
                  className={styles.title}
                  style={fittingWords(shownTitle)}
                >
                  {shownTitle}
                </h2>
                {beside}
              </div>
              <IconButton icon={X} ariaLabel={closeLabel} variant="highlighted" onClick={onClose} />
            </div>
            <div className={styles.content}>{shownContent}</div>
            {shownFooter !== undefined && <div className={styles.footer}>{shownFooter}</div>}
          </div>
        </>
      )}
    </dialog>
  )
}
