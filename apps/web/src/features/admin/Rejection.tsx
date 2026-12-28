import { useState, type ComponentProps } from 'react'
import type { StrikeReason } from '@/shared/api/client'
import type { useReject, useRejectChange } from './useAdmin'
import { ConfirmedAction } from './ConfirmedAction'
import { OptionalStrike } from './OptionalStrike'

type RejectionProps = Pick<ComponentProps<typeof ConfirmedAction>, 'texts'> & {
  readonly member: string | null
  readonly reasons: readonly StrikeReason[]
  readonly rejection: ReturnType<typeof useReject | typeof useRejectChange>
  readonly onHandled: () => void
}

export function Rejection({ texts, member, reasons, rejection, onHandled }: RejectionProps) {
  const [strike, setStrike] = useState<StrikeReason | null>(null)
  return (
    <ConfirmedAction
      texts={texts}
      change={rejection}
      variant="ghostDanger"
      onConfirm={() => rejection.mutate(strike, { onSuccess: onHandled })}
    >
      {member !== null && (
        <OptionalStrike member={member} reasons={reasons} value={strike} onChange={setStrike} />
      )}
    </ConfirmedAction>
  )
}
