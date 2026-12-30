import { clsx } from 'clsx'
import type { ReactNode, Ref } from 'react'
import { fittingOnOneLine, fittingWords } from '../../fittingWords'
import { FoamBand } from '../Foam/FoamBand'
import type { Explanation } from '../WithInfo/explanation'
import { WithInfo } from '../WithInfo/WithInfo'
import { foamAtTop } from '../../topOfScreen'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  readonly title: string
  readonly drawnTitle?: ReactNode
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly detail?: string | undefined
  readonly info?: Explanation | undefined
  readonly start?: ReactNode
  readonly children?: ReactNode
}

export function PageHeader({
  title,
  drawnTitle = title,
  titleRef,
  detail,
  info,
  start,
  children,
}: PageHeaderProps) {
  return (
    <div ref={foamAtTop} className={styles.band} data-surface="light">
      <FoamBand />
      <div className={styles.content}>
        {start}
        <div
          className={styles.heading}
          style={detail === undefined ? fittingWords(title) : fittingOnOneLine(title, detail)}
        >
          <WithInfo info={info}>
            <h1
              ref={titleRef}
              tabIndex={-1}
              className={clsx(styles.title, start !== undefined && styles.afterStart)}
            >
              {drawnTitle}
            </h1>
          </WithInfo>
          {detail !== undefined && <p className={styles.detail}>{detail}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}
