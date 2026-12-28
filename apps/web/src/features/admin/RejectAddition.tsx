import type { AdditionToCheck } from '@/shared/api/client'
import { Rejection } from './Rejection'
import { useReject } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const REASONS = ['fakeBeer', 'offTopicPhoto', 'offensiveContent'] as const

type RejectAdditionProps = {
  readonly addition: AdditionToCheck
  readonly onHandled: () => void
}

export function RejectAddition({ addition, onHandled }: RejectAdditionProps) {
  const admin = useAdminTexts()
  return (
    <Rejection
      texts={addition.kind === 'newBeer' ? admin.rejectBeer : admin.rejectCode}
      member={addition.member}
      reasons={REASONS}
      rejection={useReject(addition)}
      onHandled={onHandled}
    />
  )
}
