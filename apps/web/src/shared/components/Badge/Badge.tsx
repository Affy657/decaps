import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import type { BadgeColor } from '../../api/client'
import { Cap } from '../Cap/Cap'
import styles from './Badge.module.css'

type BadgeProps = {
  readonly color: BadgeColor
  readonly children?: ReactNode
}

export function Badge({ color, children }: BadgeProps) {
  return (
    <span className={clsx(styles.badge, styles[color])} aria-hidden="true">
      <Cap>{children}</Cap>
    </span>
  )
}
