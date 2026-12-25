import type { ReactNode } from 'react'
import styles from './BeerPanel.module.css'
import { BeerTitle, type TitledBeer } from './BeerTitle'

type BeerPanelProps = {
  readonly beer: TitledBeer
  readonly stage: ReactNode
  readonly children: ReactNode
}

export function BeerPanel({ beer, stage, children }: BeerPanelProps) {
  return (
    <main className={styles.page}>
      {stage}
      <div className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <BeerTitle beer={beer} />
          {children}
        </div>
      </div>
    </main>
  )
}
