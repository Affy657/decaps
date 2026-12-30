import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CollectionHeader.module.css'
import { useLeavingHeader } from './useLeavingHeader'

export type CollectionHeaderProps = {
  readonly title: string
  readonly drawnTitle?: ReactNode
  readonly detail?: string
  readonly onBack?: () => void
  readonly tools?: ReactNode
  readonly children?: ReactNode
}

export function CollectionHeader({
  title,
  drawnTitle,
  detail,
  onBack,
  tools,
  children,
}: CollectionHeaderProps) {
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
        drawnTitle={drawnTitle}
        detail={detail}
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
        {tools}
      </PageHeader>
      {children}
    </header>
  )
}
