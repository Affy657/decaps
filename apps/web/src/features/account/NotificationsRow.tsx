import { Bell } from 'lucide-react'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { ADDITION_KINDS, FRIEND_KINDS } from './notificationKinds'
import { SettingsLink } from './SettingsRow'
import { useMutedNotifications } from './useMutedNotifications'
import { useNotifications } from './useNotifications'

const KINDS = FRIEND_KINDS.length + ADDITION_KINDS.length

export function NotificationsRow() {
  const { notifications } = useTexts()
  const { isOn } = useNotifications()
  const { data: muted } = useMutedNotifications()
  const isCounted = isOn === true && muted !== undefined
  return (
    <SettingsLink
      icon={Bell}
      label={notifications.title}
      value={isCounted ? notifications.outOf(KINDS - muted.length, KINDS) : undefined}
      to={PATHS.notificationSettings}
    />
  )
}
