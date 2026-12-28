import type { AdditionToCheck } from '@/shared/api/client'
import { Rejection } from './Rejection'
import { useReject } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const PHOTO_REASONS = ['offTopicPhoto', 'offensiveContent'] as const
const REASONS = ['fakeBeer', ...PHOTO_REASONS] as const

type RejectAdditionProps = {
  readonly addition: AdditionToCheck
  readonly onHandled: () => void
}

export function RejectAddition({ addition, onHandled }: RejectAdditionProps) {
  const admin = useAdminTexts()
  return (
    <Rejection
      texts={admin.rejectAddition[addition.kind]}
      member={addition.member}
      reasons={addition.kind === 'photo' ? PHOTO_REASONS : REASONS}
      rejection={useReject(addition)}
      onHandled={onHandled}
    />
  )
}
