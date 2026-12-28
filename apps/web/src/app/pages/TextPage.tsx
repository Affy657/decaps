import { ChevronLeft, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { foamAtTop } from '@/shared/topOfScreen'
import styles from './TextPage.module.css'

type TextPageProps = {
  readonly title: string
  readonly icon: LucideIcon
  readonly children: ReactNode
}

export function TextPage({ title, icon: Icon, children }: TextPageProps) {
  const { common } = useTexts()
  const goBack = useGoBack(PATHS.home)
  return (
    <main className={styles.page}>
      <PageHeader
        title={title}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={common.back}
            variant="highlighted"
            onClick={goBack}
          />
        }
      />
      <div className={styles.picture}>
        <Cap>
          <Icon className={styles.icon} aria-hidden="true" />
        </Cap>
      </div>
      <div ref={foamAtTop} data-surface="light">
        <FoamEdge />
        <div className={styles.panel}>
          <div className={styles.text}>{children}</div>
        </div>
      </div>
    </main>
  )
}

const NOTHING: readonly never[] = []

type TextSectionProps = {
  readonly title: string
  readonly paragraphs?: readonly string[]
  readonly entries?: readonly { readonly name: string; readonly text: string }[]
  readonly children?: ReactNode
}

export function TextSection({
  title,
  paragraphs = NOTHING,
  entries = NOTHING,
  children,
}: TextSectionProps) {
  const heading = useId()
  return (
    <section className={styles.section} aria-labelledby={heading}>
      <h2 id={heading} className={styles.heading}>
        {title}
      </h2>
      {entries.length > 0 && (
        <dl className={styles.entries}>
          {entries.map(({ name, text }) => (
            <div key={name}>
              <dt className={styles.name}>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {children !== undefined && <div>{children}</div>}
    </section>
  )
}
