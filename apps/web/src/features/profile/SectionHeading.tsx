import type { ReactNode } from 'react'
import styles from './SectionHeading.module.css'

type SectionHeadingProps = {
  readonly title: string
  readonly children?: ReactNode
}

export function SectionHeading({ title, children }: SectionHeadingProps) {
  return (
    <div className={styles.heading}>
      <h2 className={styles.title}>{title}</h2>
      {children !== undefined && <div className={styles.action}>{children}</div>}
    </div>
  )
}
