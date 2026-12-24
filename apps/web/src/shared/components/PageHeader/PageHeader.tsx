import { clsx } from 'clsx'
import type { ReactNode, Ref } from 'react'
import { fittingWords } from '../../fittingWords'
import { FoamBand } from '../Foam/FoamBand'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly start?: ReactNode
  readonly action?: ReactNode
  readonly subtitle?: ReactNode
  readonly children?: ReactNode
}

export function PageHeader({
  title,
  titleRef,
  start,
  action,
  subtitle,
  children,
}: PageHeaderProps) {
  return (
    <div className={styles.band} data-surface="light">
      <FoamBand />
      <div className={styles.content}>
        {start}
        <div className={clsx(styles.heading, action !== undefined && styles.withAction)}>
          <h1
            ref={titleRef}
            tabIndex={-1}
            style={fittingWords(title)}
            className={clsx(styles.title, start !== undefined && styles.afterStart)}
          >
            {title}
          </h1>
          {action}
        </div>
        {children}
      </div>
      {subtitle !== undefined && <div className={styles.subtitle}>{subtitle}</div>}
    </div>
  )
}
