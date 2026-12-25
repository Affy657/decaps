import { Info, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import styles from './InfoBubble.module.css'

export type Explanation = {
  readonly ariaLabel: string
  readonly icon?: LucideIcon
  readonly text: string
}

type InfoBubbleProps = Explanation & { readonly children: ReactNode }

export function InfoBubble({ ariaLabel, icon: Icon, text, children }: InfoBubbleProps) {
  const rowRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLParagraphElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined
    bubbleRef.current?.scrollIntoView({ block: 'nearest' })
    const closeFromElsewhere = ({ target }: PointerEvent) => {
      if (target instanceof Node && !rowRef.current?.contains(target)) setIsOpen(false)
    }
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setIsOpen(false)
    }
    document.addEventListener('pointerdown', closeFromElsewhere)
    document.addEventListener('keydown', closeWithEscape)
    return () => {
      document.removeEventListener('pointerdown', closeFromElsewhere)
      document.removeEventListener('keydown', closeWithEscape)
    }
  }, [isOpen])

  return (
    <div ref={rowRef} className={styles.row}>
      {children}
      <button
        type="button"
        className={styles.button}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Info className={styles.icon} aria-hidden="true" />
      </button>
      <div aria-live="polite">
        {isOpen && (
          <p ref={bubbleRef} className={styles.bubble}>
            {Icon !== undefined && <Icon className={styles.subject} aria-hidden="true" />}
            {text}
          </p>
        )}
      </div>
    </div>
  )
}

type WithInfoProps = {
  readonly info: Explanation | undefined
  readonly children: ReactNode
}

export function WithInfo({ info, children }: WithInfoProps) {
  return info === undefined ? children : <InfoBubble {...info}>{children}</InfoBubble>
}
