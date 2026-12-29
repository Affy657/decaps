import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './HardShadow.module.css'

type HardShadowProps = {
  readonly className?: string | undefined
  readonly children: ReactNode
}

export function HardShadow({ className, children }: HardShadowProps) {
  return (
    <span className={clsx(styles.shadow, className)} aria-hidden="true">
      {children}
    </span>
  )
}
