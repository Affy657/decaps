import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Problem } from '@/features/account/Problem'
import type { OwnStrike } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './StrikeWarning.module.css'
import { useAcknowledge, useUnreadStrike } from './useStrikes'

function StrikeFacts({ strike }: { readonly strike: OwnStrike }) {
  const { strikes } = useTexts()
  const { reason, beerName, expiresAt, additionsBlockedUntil } = strike
  return (
    <>
      <p className={styles.reason}>{strikes.about(strikes.reasons[reason], beerName)}</p>
      {additionsBlockedUntil !== null && (
        <p>{strikes.blockedUntil(new Date(additionsBlockedUntil))}</p>
      )}
      <p>{additionsBlockedUntil === null ? strikes.nextBlocks : strikes.nextSuspends}</p>
      <p>{strikes.expires(new Date(expiresAt))}</p>
    </>
  )
}

export function StrikeWarning() {
  const { common, strikes } = useTexts()
  const navigate = useNavigate()
  const strike = useUnreadStrike()
  const acknowledgement = useAcknowledge()
  const [closed, setClosed] = useState<string | null>(null)

  const acknowledge = (onSuccess?: () => void) => {
    if (strike !== undefined) acknowledgement.mutate(strike.id, { onSuccess: () => onSuccess?.() })
  }
  const close = () => setClosed(strike?.id ?? null)

  return (
    <Sheet
      open={strike !== undefined && strike.id !== closed}
      title={strike === undefined ? '' : strikes.title(strike.rank)}
      closeLabel={common.close}
      onClose={close}
    >
      {strike !== undefined && (
        <div className={styles.warning}>
          <StrikeFacts strike={strike} />
          <Problem error={acknowledgement.error} />
          <Button fullWidth loading={acknowledgement.isPending} onClick={() => acknowledge()}>
            {strikes.acknowledge}
          </Button>
          <Button
            variant="secondary"
            fullWidth
            disabled={acknowledgement.isPending}
            onClick={() => acknowledge(() => void navigate(PATHS.feedback))}
          >
            {strikes.write}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
