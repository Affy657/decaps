import { Check } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { FeedbackForm } from './FeedbackForm'
import styles from './FeedbackPage.module.css'
import { useSendFeedback } from './useSendFeedback'

export function FeedbackPage() {
  const { memberFeedback } = useTexts()
  const goBack = useGoBack(PATHS.settings)
  const sending = useSendFeedback()

  if (!sending.isSuccess) return <FeedbackForm sending={sending} onBack={goBack} />
  return (
    <main className={styles.sent}>
      <MessageScreen
        title={memberFeedback.sentTitle}
        titleRef={focusOnMount}
        description={memberFeedback.sentText}
        picture={
          <Cap>
            <Check className={styles.check} aria-hidden="true" />
          </Cap>
        }
      >
        <Button fullWidth onClick={goBack}>
          {memberFeedback.backToSettings}
        </Button>
        <Button variant="secondary" fullWidth onClick={sending.reset}>
          {memberFeedback.writeAnother}
        </Button>
      </MessageScreen>
    </main>
  )
}
