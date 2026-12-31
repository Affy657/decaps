import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Explanation } from '@/shared/components/WithInfo/explanation'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import layoutStyles from '@/styles/layout.module.css'
import styles from './Screen.module.css'

type ScreenProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly info?: Explanation
  readonly onBack?: () => void
  readonly aside?: ReactNode
  readonly aboveBar?: boolean
  readonly children: ReactNode
}

export function Screen({
  title,
  titleRef = null,
  info,
  onBack,
  aside,
  aboveBar = onBack === undefined,
  children,
}: ScreenProps) {
  const texts = useTexts()
  return (
    <main className={clsx(styles.screen, aboveBar && styles.aboveBar)}>
      <Bubbles moving behindPage />
      <PageHeader
        title={title}
        titleRef={titleRef}
        info={info}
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
        {aside !== undefined && <div className={styles.buttons}>{aside}</div>}
      </PageHeader>
      <div className={layoutStyles.fillingColumn}>{children}</div>
    </main>
  )
}
