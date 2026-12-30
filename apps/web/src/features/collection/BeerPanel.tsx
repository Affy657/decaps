import type { ReactNode } from 'react'
import { foamAtTop } from '@/shared/topOfScreen'
import styles from './BeerPanel.module.css'

type BeerPanelProps = {
  readonly stage: ReactNode
  readonly notice?: ReactNode
  readonly children: ReactNode
}

export function BeerPanel({ stage, notice, children }: BeerPanelProps) {
  return (
    <main className={styles.page}>
      {stage}
      <div ref={foamAtTop} className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <div className={styles.notice}>{notice}</div>
          {children}
        </div>
      </div>
    </main>
  )
}
