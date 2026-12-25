import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Progress } from '@/shared/api/client'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CollectionHeader.module.css'
import { useLeavingHeader } from './useLeavingHeader'

export type CollectionHeaderProps = {
  readonly title: string
  readonly progress?: Pick<Progress, 'level' | 'remainingExperience'>
  readonly onBack?: () => void
  readonly children?: ReactNode
}

export function CollectionHeader({ title, progress, onBack, children }: CollectionHeaderProps) {
  const texts = useTexts()
  const { headerRef, awayHeight, comeBack } = useLeavingHeader()
  return (
    <header
      ref={headerRef}
      className={clsx(styles.header, awayHeight !== null && styles.away)}
      style={{ '--header-height': `${awayHeight ?? 0}px` }}
      onFocus={comeBack}
    >
      <PageHeader
        title={title}
        start={
          onBack && (
            <IconButton
              icon={ChevronLeft}
              ariaLabel={texts.common.back}
              variant="highlighted"
              onClick={onBack}
            />
          )
        }
      >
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
