import type { ReactNode } from 'react'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import styles from './ExplainedSection.module.css'

type ExplainedSectionProps = {
  readonly title: string
  readonly info: string
  readonly children: ReactNode
}

export function ExplainedSection({ title, info, children }: ExplainedSectionProps) {
  return (
    <section>
      <div className={styles.heading}>
        <WithInfo info={{ title, text: info }}>
          <h2 className={styles.title}>{title}</h2>
        </WithInfo>
      </div>
      {children}
    </section>
  )
}
