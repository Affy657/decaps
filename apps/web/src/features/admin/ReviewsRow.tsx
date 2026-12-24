import { ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router'
import { SettingsRow } from '@/features/account/SettingsRow'
import { useProfile } from '@/features/account/useProfile'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { CountCap } from './CountCap'
import { useReviews } from './useAdmin'

export function ReviewsRow() {
  const { admin } = useTexts()
  const navigate = useNavigate()
  const isAdmin = useProfile().data?.isAdmin === true
  const { data: additions = [] } = useReviews(isAdmin)
  if (!isAdmin) return null
  return (
    <SettingsRow
      icon={ShieldCheck}
      label={admin.title}
      hint={admin.visibility}
      value={<CountCap count={additions.length} />}
      onClick={() => void navigate(PATHS.reviews)}
    />
  )
}
