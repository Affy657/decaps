import type { ReactNode } from 'react'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Collection } from './collectedBeer'
import styles from './CollectionHeader.module.css'

type CollectionHeaderProps = {
  readonly title: string
  readonly progress?: Pick<Collection, 'level' | 'remainingExperience'>
  readonly children?: ReactNode
}

export function CollectionHeader({ title, progress, children }: CollectionHeaderProps) {
  const texts = useTexts()
  return (
    <header className={styles.header}>
      <div className={styles.band}>
        <FoamBand />
        <div className={styles.summary}>
          <h1 className={styles.title}>{title}</h1>
          {progress !== undefined && (
            <p className={styles.level}>
              <strong>{texts.newBeer.level(progress.level)}</strong>
              {texts.collection.remaining(progress.remainingExperience)}
            </p>
          )}
        </div>
      </div>
      {children}
    </header>
  )
}
