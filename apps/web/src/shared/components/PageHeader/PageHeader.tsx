import type { ReactNode } from 'react'
import { FoamBand } from '../Foam/FoamBand'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  readonly title: string
  readonly start?: ReactNode
  readonly children?: ReactNode
}

export function PageHeader({ title, start, children }: PageHeaderProps) {
  return (
    <div className={styles.band} data-surface="light">
      <FoamBand />
      <div className={styles.content}>
        {start}
        <h1 className={styles.title}>{title}</h1>
        {children}
      </div>
    </div>
  )
}
