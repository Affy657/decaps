import { useProfile } from '@/features/account/useProfile'
import type { StrikeReason } from '@/shared/api/client'
import { StrikeChoice } from './StrikeChoice'
import { useAdminTexts } from './useAdminTexts'

type OptionalStrikeProps = {
  readonly member: string
  readonly reasons: readonly StrikeReason[]
  readonly value: StrikeReason | null
  readonly onChange: (reason: StrikeReason | null) => void
}

export function OptionalStrike(props: OptionalStrikeProps) {
  const admin = useAdminTexts()
  const { data: profile } = useProfile()
  if (props.member === profile?.username) return null
  return <StrikeChoice {...props} noneLabel={admin.withoutStrike} />
}
