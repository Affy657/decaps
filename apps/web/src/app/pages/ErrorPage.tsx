import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FullPage.module.css'

export function ErrorPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen
        tone="error"
        title={texts.errorPage.title}
        description={texts.errorPage.description}
        picture={<Cap tone="red">{texts.common.appName}</Cap>}
      >
        <Button fullWidth onClick={() => window.location.reload()}>
          {texts.errorPage.reload}
        </Button>
      </MessageScreen>
    </main>
  )
}
