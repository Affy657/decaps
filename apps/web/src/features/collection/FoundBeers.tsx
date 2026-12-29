import type { ReactNode } from 'react'
import { Card } from '@/shared/components/Card/Card'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FoundBeers.module.css'

type FoundBeersProps = {
  readonly heading: string
  readonly info?: string
  readonly count: string
  readonly ratio: number
  readonly children: ReactNode
}

export function FoundBeers({ heading, info, count, ratio, children }: FoundBeersProps) {
  const { common } = useTexts()
  const title = <h2 className={styles.title}>{heading}</h2>
  return (
    <section className={styles.beers}>
      <Card>
        <div className={styles.line}>
          {info === undefined ? (
            title
          ) : (
            <InfoBubble ariaLabel={common.about(heading)} text={info}>
              {title}
            </InfoBubble>
          )}
          <strong className={styles.count}>{count}</strong>
        </div>
        <ProgressBar ratio={ratio} ariaLabel={heading} ariaValueText={count} />
      </Card>
      {children}
    </section>
  )
}
