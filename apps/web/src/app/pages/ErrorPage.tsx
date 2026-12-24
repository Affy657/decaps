import { RotateCw } from 'lucide-react'
import { SpilledBottle } from '@/features/outage/SpilledBottle'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FullPage.module.css'

export function ErrorPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen
        tone="error"
        title={texts.outage.title}
        description={texts.outage.broken}
        picture={<SpilledBottle />}
      >
        <Button fullWidth onClick={() => window.location.reload()}>
          <RotateCw className={styles.icon} aria-hidden="true" />
          {texts.outage.reload}
        </Button>
      </MessageScreen>
    </main>
  )
}
