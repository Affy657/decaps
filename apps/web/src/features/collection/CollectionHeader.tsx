import type { ReactNode } from 'react'
import type { Progress } from '@/shared/api/client'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CollectionHeader.module.css'

type CollectionHeaderProps = {
  readonly title: string
  readonly progress?: Pick<Progress, 'level' | 'remainingExperience'>
  readonly children?: ReactNode
}

export function CollectionHeader({ title, progress, children }: CollectionHeaderProps) {
  const texts = useTexts()
  return (
    <header className={styles.header}>
      <PageHeader title={title}>
        {progress !== undefined && (
          <p className={styles.level}>
            <strong>{texts.newBeer.level(progress.level)}</strong>
            {texts.collection.remaining(progress.remainingExperience)}
          </p>
        )}
      </PageHeader>
      {children}
    </header>
  )
}
