import type { ReactNode } from 'react'
import { foamAtTop } from '@/shared/topOfScreen'
import styles from './BeerPanel.module.css'
import { BeerTitle, type BeerTitleProps } from './BeerTitle'

type BeerPanelProps = BeerTitleProps & {
  readonly stage: ReactNode
  readonly children: ReactNode
}

export function BeerPanel({ beer, reader, info, stage, children }: BeerPanelProps) {
  return (
    <main className={styles.page}>
      {stage}
      <div ref={foamAtTop} className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <BeerTitle beer={beer} reader={reader} info={info} />
          {children}
        </div>
      </div>
    </main>
  )
}
