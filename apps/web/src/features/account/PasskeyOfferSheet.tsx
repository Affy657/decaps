import { Fingerprint } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './PasskeyOfferSheet.module.css'
import { closePasskeyOffer } from './passkeyOffer'
import { Problem } from './Problem'
import { useCanUsePasskeys } from './useCanUsePasskeys'
import { useCreatePasskey } from './useCreatePasskey'

const focusOn = (button: HTMLButtonElement | null) => button?.focus()

export function PasskeyOfferSheet() {
  const { common, passkeys } = useTexts()
  const canUse = useCanUsePasskeys()
  const creation = useCreatePasskey()
  const [isClosed, setIsClosed] = useState(false)
  const isCreated = creation.data === true

  const close = () => {
    if (creation.isPending) return
    closePasskeyOffer()
    setIsClosed(true)
  }

  return (
    <Sheet
      open={canUse && !isClosed}
      title={isCreated ? passkeys.created : passkeys.offer}
      closeLabel={common.close}
      onClose={close}
    >
      <div className={styles.content}>
        <div className={styles.promise}>
          <Fingerprint className={styles.icon} aria-hidden="true" />
          <p role="status">{isCreated ? passkeys.createdText : passkeys.offerText}</p>
        </div>
        <Problem error={creation.error} />
        {isCreated ? (
          <Button ref={focusOn} fullWidth onClick={close}>
            {passkeys.understood}
          </Button>
        ) : (
          <>
            <Button fullWidth loading={creation.isPending} onClick={() => creation.mutate()}>
              {passkeys.create}
            </Button>
            <Button variant="secondary" fullWidth disabled={creation.isPending} onClick={close}>
              {passkeys.later}
            </Button>
          </>
        )}
      </div>
    </Sheet>
  )
}
