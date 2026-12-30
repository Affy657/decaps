import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { DoneMark } from '@/features/collection/DoneMark'
import { fittingWords } from '@/shared/fittingWords'
import styles from './Crate.module.css'

type CrateBodyProps = {
  readonly title: string
  readonly count: string | null
  readonly children: ReactNode
}

export function CrateBody({ title, count, children }: CrateBodyProps) {
  return (
    <>
      <span className={styles.beers} aria-hidden="true">
        {children}
      </span>
      <span className={clsx(styles.plank, styles.front)}>
        <span className={styles.title} style={fittingWords(title)}>
          {title}
        </span>
        {count === null ? <DoneMark /> : <strong className={styles.count}>{count}</strong>}
      </span>
      <span className={clsx(styles.plank, styles.slat)} />
    </>
  )
}
