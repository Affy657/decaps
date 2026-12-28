import { useId, type ReactNode } from 'react'
import styles from './GuideSection.module.css'

type GuideSectionProps = {
  readonly title: string
  readonly aside?: string
  readonly children: ReactNode
}

export function GuideSection({ title, aside, children }: GuideSectionProps) {
  const heading = useId()
  return (
    <section className={styles.section} aria-labelledby={heading}>
      <div className={styles.line}>
        <h2 id={heading} className={styles.title}>
          {title}
        </h2>
        {aside !== undefined && <strong>{aside}</strong>}
      </div>
      {children}
    </section>
  )
}
