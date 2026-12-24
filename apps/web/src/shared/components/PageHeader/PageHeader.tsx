import { clsx } from 'clsx'
import type { ReactNode, Ref } from 'react'
import { FoamBand } from '../Foam/FoamBand'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly start?: ReactNode
  readonly children?: ReactNode
}

export function PageHeader({ title, titleRef, start, children }: PageHeaderProps) {
  return (
    <div className={styles.band} data-surface="light">
      <FoamBand />
      <div className={styles.content}>
        {start}
        <h1
          ref={titleRef}
          tabIndex={-1}
          className={clsx(styles.title, start !== undefined && styles.afterStart)}
        >
          {title}
        </h1>
        {children}
      </div>
    </div>
  )
}
