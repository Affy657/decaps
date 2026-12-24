import { ShieldCheck } from 'lucide-react'
import { SettingsLink } from '@/features/account/SettingsRow'
import { useProfile } from '@/features/account/useProfile'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { CountCap } from './CountCap'
import { countReviews, useReviews } from './useAdmin'

export function ReviewsRow() {
  const { admin } = useTexts()
  const isAdmin = useProfile().data?.isAdmin === true
  const { data: reviews } = useReviews(isAdmin)
  if (!isAdmin) return null
  return (
    <SettingsLink
      icon={ShieldCheck}
      label={admin.title}
      hint={admin.visibility}
      value={<CountCap count={reviews === undefined ? 0 : countReviews(reviews)} />}
      to={PATHS.reviews}
    />
  )
}
