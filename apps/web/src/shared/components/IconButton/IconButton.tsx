import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'
import styles from './IconButton.module.css'

type IconButtonProps = {
  readonly icon: LucideIcon
  readonly ariaLabel: string
  readonly pressed?: boolean
  readonly variant?: 'plain' | 'raised' | 'highlighted' | 'danger'
  readonly onClick?: () => void
}

export function IconButton({
  icon: Icon,
  ariaLabel,
  pressed,
  variant = 'plain',
  onClick,
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx(styles.button, styles[variant], pressed === true && styles.pressed)}
    >
      <Icon className={styles.icon} aria-hidden="true" />
    </button>
  )
}
