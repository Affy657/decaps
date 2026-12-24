import type { AdditionToCheck } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { ConfirmedAction } from './ConfirmedAction'
import { useReject } from './useAdmin'

type RejectAdditionProps = {
  readonly addition: AdditionToCheck
  readonly onHandled: () => void
}

export function RejectAddition({ addition, onHandled }: RejectAdditionProps) {
  const { admin } = useTexts()
  const rejection = useReject(addition)
  return (
    <ConfirmedAction
      texts={addition.kind === 'newBeer' ? admin.rejectBeer : admin.rejectCode}
      change={rejection}
      variant="ghostDanger"
      onConfirm={() => rejection.mutate(undefined, { onSuccess: onHandled })}
    />
  )
}
