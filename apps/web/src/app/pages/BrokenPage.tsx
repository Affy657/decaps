import { RotateCw } from 'lucide-react'
import { SpilledBottle } from '@/features/outage/SpilledBottle'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { OutageTexts } from '@/shared/i18n/outage'
import styles from './FullPage.module.css'

type BrokenPageProps = { readonly texts: OutageTexts }

export function BrokenPage({ texts }: BrokenPageProps) {
  return (
    <main className={styles.page}>
      <MessageScreen
        tone="error"
        title={texts.title}
        description={texts.broken}
        picture={<SpilledBottle />}
      >
        <Button fullWidth onClick={() => window.location.reload()}>
          <RotateCw className={styles.icon} aria-hidden="true" />
          {texts.reload}
        </Button>
      </MessageScreen>
    </main>
  )
}
