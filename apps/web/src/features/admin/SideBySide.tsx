import type { ReactNode } from 'react'
import styles from './SideBySide.module.css'

type SideBySideProps = {
  readonly facts: ReactNode
  readonly children: ReactNode
}

export function SideBySide({ facts, children }: SideBySideProps) {
  return (
    <div className={styles.pair}>
      <div className={styles.facts}>{facts}</div>
      {children}
    </div>
  )
}
