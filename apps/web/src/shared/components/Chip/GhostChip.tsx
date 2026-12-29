import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './Chip.module.css'

type GhostChipProps = {
  readonly ariaLabel: string
  readonly children: ReactNode
}

export function GhostChip({ ariaLabel, children }: GhostChipProps) {
  return (
    <span className={clsx(styles.chip, styles.ghost)} role="img" aria-label={ariaLabel}>
      {children}
    </span>
  )
}
