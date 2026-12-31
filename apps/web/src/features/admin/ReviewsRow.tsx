import { ShieldCheck } from 'lucide-react'
import { useProfile } from '@/features/account/useProfile'
import { useTexts } from '@/shared/i18n/useTexts'
import { SettingsLink } from '@/shared/page/SettingsRow'
import { PATHS } from '@/shared/paths'
import { CountCap } from './CountCap'
import { isProofMissing } from './recentProof'
import { countReviews, useReviews } from './useAdmin'

export function ReviewsRow() {
  const { admin } = useTexts()
  const isAdmin = useProfile().data?.isAdmin === true
  const { data: reviews, error } = useReviews(isAdmin)
  if (!isAdmin) return null
  return (
    <SettingsLink
      icon={ShieldCheck}
      label={admin.title}
      hint={isProofMissing(error) ? admin.locked : admin.visibility}
      value={<CountCap count={reviews === undefined ? 0 : countReviews(reviews)} />}
      to={PATHS.reviews}
    />
  )
}
