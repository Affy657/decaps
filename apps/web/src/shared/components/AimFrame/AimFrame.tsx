import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './AimFrame.module.css'

type AimFrameProps = {
  readonly shape: 'code' | 'beer'
  readonly sweeping?: boolean
  readonly children?: ReactNode
}

export function AimFrame({ shape, sweeping = false, children }: AimFrameProps) {
  return (
    <div className={clsx(styles.frame, styles[shape])}>
      <span className={styles.corners} aria-hidden="true" />
      {sweeping && <span className={styles.line} aria-hidden="true" />}
      {children}
    </div>
  )
}
