import type { ReactNode } from 'react'
import styles from './AimFrame.module.css'

type AimFrameProps = {
  readonly sweeping?: boolean
  readonly children?: ReactNode
}

export function AimFrame({ sweeping = false, children }: AimFrameProps) {
  return (
    <div className={styles.frame}>
      <span className={styles.corners} aria-hidden="true" />
      {sweeping && <span className={styles.line} aria-hidden="true" />}
      {children}
    </div>
  )
}
