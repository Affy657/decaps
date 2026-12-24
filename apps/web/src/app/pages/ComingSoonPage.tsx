import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FullPage.module.css'

export function ComingSoonPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen
        title={texts.comingSoon.title}
        description={texts.comingSoon.description}
        picture={<Cap>{texts.common.appName}</Cap>}
      />
    </main>
  )
}
