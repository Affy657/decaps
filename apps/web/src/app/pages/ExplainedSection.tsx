import type { ReactNode } from 'react'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ExplainedSection.module.css'

type ExplainedSectionProps = {
  readonly title: string
  readonly info: string
  readonly children: ReactNode
}

export function ExplainedSection({ title, info, children }: ExplainedSectionProps) {
  const { common } = useTexts()
  return (
    <section>
      <div className={styles.heading}>
        <InfoBubble ariaLabel={common.about(title)} text={info}>
          <h2 className={styles.title}>{title}</h2>
        </InfoBubble>
      </div>
      {children}
    </section>
  )
}
