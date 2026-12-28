import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LooseCap.module.css'
import type { LooseCapHold } from './useLooseCap'

type LooseCapProps = {
  readonly hold: LooseCapHold
  readonly wobbling?: boolean
  readonly onFallen: () => void
  readonly children: ReactNode
}

export function LooseCap({ hold, wobbling = false, onFallen, children }: LooseCapProps) {
  const { game } = useTexts()
  const { touches, isFalling, touch } = hold
  return (
    <button
      type="button"
      aria-label={game.looseCap}
      className={clsx(styles.cap, wobbling && styles.wobbling, isFalling && styles.falling)}
      style={{ '--touches': touches }}
      onClick={touch}
      onAnimationEnd={isFalling ? onFallen : undefined}
    >
      {children}
    </button>
  )
}
