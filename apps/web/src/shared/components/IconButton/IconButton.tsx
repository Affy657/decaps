import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'
import type { Ref } from 'react'
import { vibrate } from '../../feedback/vibrations'
import { Burst } from './Burst'
import styles from './IconButton.module.css'

type IconButtonProps = {
  readonly icon: LucideIcon
  readonly ariaLabel: string
  readonly pressed?: boolean
  readonly variant?: 'plain' | 'raised' | 'highlighted' | 'danger' | 'test'
  readonly count?: number
  readonly ref?: Ref<HTMLButtonElement> | undefined
  readonly onClick?: () => void
}

export function IconButton({
  icon: Icon,
  ariaLabel,
  pressed,
  variant = 'plain',
  count = 0,
  ref,
  onClick,
}: IconButtonProps) {
  const tap = () => {
    if (pressed !== undefined) vibrate('tap')
    onClick?.()
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={pressed}
      onClick={tap}
      className={clsx(
        styles.button,
        styles[variant],
        pressed === true && styles.pressed,
        count > 0 && styles.counted,
      )}
    >
      {pressed !== undefined && <Burst on={pressed} />}
      <Icon className={styles.icon} aria-hidden="true" />
      {count > 0 && <span className={styles.count}>{count}</span>}
    </button>
  )
}
