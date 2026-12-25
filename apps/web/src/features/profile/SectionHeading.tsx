import type { ReactNode } from 'react'
import { WithInfo, type Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import styles from './SectionHeading.module.css'

type SectionHeadingProps = {
  readonly title: string
  readonly info?: Explanation
  readonly children?: ReactNode
}

export function SectionHeading({ title, info, children }: SectionHeadingProps) {
  return (
    <div className={styles.heading}>
      <WithInfo info={info}>
        <h2 className={styles.title}>{title}</h2>
      </WithInfo>
      {children !== undefined && <div className={styles.action}>{children}</div>}
    </div>
  )
}
