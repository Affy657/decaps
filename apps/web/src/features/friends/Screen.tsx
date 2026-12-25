import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Screen.module.css'

type ScreenProps = {
  readonly title: string
  readonly titleRef?: Ref<HTMLHeadingElement>
  readonly info?: Explanation
  readonly onBack?: () => void
  readonly aside?: ReactNode
  readonly children: ReactNode
}

export function Screen({ title, titleRef = null, info, onBack, aside, children }: ScreenProps) {
  const texts = useTexts()
  return (
    <main className={clsx(styles.screen, onBack === undefined && styles.aboveBar)}>
      <div className={styles.bubbles}>
        <Bubbles moving />
      </div>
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
        {aside}
      </PageHeader>
      <div className={styles.content}>{children}</div>
    </main>
  )
}
