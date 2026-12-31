import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ArrivalScreen.module.css'
import { Envelope } from './Envelope'

type ArrivalScreenProps = {
  readonly title: string
  readonly description?: string | undefined
  readonly refused?: boolean
  readonly onBack: () => void
  readonly children: ReactNode
}

export function ArrivalScreen({
  title,
  description,
  refused = false,
  onBack,
  children,
}: ArrivalScreenProps) {
  const { common } = useTexts()
  return (
    <main className={styles.page}>
      <div className={styles.back}>
        <IconButton icon={ChevronLeft} ariaLabel={common.back} variant="raised" onClick={onBack} />
      </div>
      <MessageScreen
        key={title}
        tone={refused ? 'error' : 'neutral'}
        title={title}
        titleRef={focusOnMount}
        description={description}
        picture={<Envelope refused={refused} />}
      >
        {children}
      </MessageScreen>
    </main>
  )
}
