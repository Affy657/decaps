import { clsx } from 'clsx'
import type { ReactNode, Ref } from 'react'
import { fittingWords } from '../../fittingWords'
import { FoamBand } from '../Foam/FoamBand'
import { WithInfo, type Explanation } from '../InfoBubble/InfoBubble'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly info?: Explanation | undefined
  readonly start?: ReactNode
  readonly action?: ReactNode
  readonly subtitle?: ReactNode
  readonly children?: ReactNode
}

export function PageHeader({
  title,
  titleRef,
  info,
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
          <WithInfo info={info}>
            <h1
              ref={titleRef}
              tabIndex={-1}
              style={fittingWords(title)}
              className={clsx(styles.title, start !== undefined && styles.afterStart)}
            >
              {title}
            </h1>
          </WithInfo>
          {action}
        </div>
        {children}
      </div>
      {subtitle !== undefined && <div className={styles.subtitle}>{subtitle}</div>}
    </div>
  )
}
