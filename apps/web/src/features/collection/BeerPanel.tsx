import type { ReactNode } from 'react'
import styles from './BeerPanel.module.css'
import { BeerTitle, type BeerTitleProps } from './BeerTitle'

type BeerPanelProps = BeerTitleProps & {
  readonly stage: ReactNode
  readonly children: ReactNode
}

export function BeerPanel({ beer, isOwned, stage, children }: BeerPanelProps) {
  return (
    <main className={styles.page}>
      {stage}
      <div className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <BeerTitle beer={beer} isOwned={isOwned} />
          {children}
        </div>
      </div>
    </main>
  )
}
