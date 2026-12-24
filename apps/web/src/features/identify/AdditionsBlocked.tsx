import { Ban } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './AdditionsBlocked.module.css'

export function AdditionsBlocked({ onScanAgain }: { readonly onScanAgain: () => void }) {
  const texts = useTexts()
  return (
    <MessageScreen
      title={texts.identify.blockedTitle}
      titleRef={focusOnMount}
      description={texts.identify.blockedText}
      picture={
        <Cap tone="red">
          <Ban className={styles.icon} aria-hidden="true" />
        </Cap>
      }
    >
      <Button fullWidth onClick={onScanAgain}>
        {texts.scan.again}
      </Button>
      <ButtonLink variant="ghost" to={PATHS.collection}>
        {texts.newBeer.seeCollection}
      </ButtonLink>
    </MessageScreen>
  )
}
