import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './AimFrame.module.css'

type AimFrameProps = {
  readonly look?: 'camera' | 'drawn'
  readonly sweeping?: boolean
  readonly children?: ReactNode
}

export function AimFrame({ look = 'camera', sweeping = false, children }: AimFrameProps) {
  return (
    <div className={clsx(styles.frame, look === 'drawn' && styles.drawn)}>
      <span className={styles.corners} aria-hidden="true" />
      {sweeping && <span className={styles.line} aria-hidden="true" />}
      {children}
    </div>
  )
}
