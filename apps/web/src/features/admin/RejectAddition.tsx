import { useState } from 'react'
import type { AdditionToCheck, StrikeReason } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { ConfirmedAction } from './ConfirmedAction'
import { OptionalStrike } from './OptionalStrike'
import { useReject } from './useAdmin'

const REASONS = ['fakeBeer', 'offTopicPhoto', 'offensiveContent'] as const

type RejectAdditionProps = {
  readonly addition: AdditionToCheck
  readonly onHandled: () => void
}

export function RejectAddition({ addition, onHandled }: RejectAdditionProps) {
  const { admin } = useTexts()
  const rejection = useReject(addition)
  const [strike, setStrike] = useState<StrikeReason | null>(null)
  const { member } = addition
  return (
    <ConfirmedAction
      texts={addition.kind === 'newBeer' ? admin.rejectBeer : admin.rejectCode}
      change={rejection}
      variant="ghostDanger"
      onConfirm={() => rejection.mutate(strike, { onSuccess: onHandled })}
    >
      {member !== null && (
        <OptionalStrike member={member} reasons={REASONS} value={strike} onChange={setStrike} />
      )}
    </ConfirmedAction>
  )
}
