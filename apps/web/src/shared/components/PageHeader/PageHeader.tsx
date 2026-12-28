import { clsx } from 'clsx'
import type { ReactNode, Ref } from 'react'
import { fittingWords } from '../../fittingWords'
import { FoamBand } from '../Foam/FoamBand'
import { WithInfo, type Explanation } from '../InfoBubble/InfoBubble'
import { foamAtTop } from '../../topOfScreen'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly detail?: string | undefined
  readonly info?: Explanation | undefined
  readonly start?: ReactNode
  readonly children?: ReactNode
}

export function PageHeader({ title, titleRef, detail, info, start, children }: PageHeaderProps) {
  return (
    <div ref={foamAtTop} className={styles.band} data-surface="light">
      <FoamBand />
      <div className={styles.content}>
        {start}
        <div className={styles.heading}>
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
          {detail !== undefined && <p className={styles.detail}>{detail}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}
