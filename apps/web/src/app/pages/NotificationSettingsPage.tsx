import { NotificationKinds } from '@/features/account/NotificationKinds'
import { NotificationSetting } from '@/features/account/NotificationSetting'
import { useMutedNotifications } from '@/features/account/useMutedNotifications'
import { useNotifications } from '@/features/account/useNotifications'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './NotificationSettingsPage.module.css'

export function NotificationSettingsPage() {
  const { notifications } = useTexts()
  const goBack = useGoBack(PATHS.settings)
  const { isOn } = useNotifications()
  const muted = useMutedNotifications()
  return (
    <Screen title={notifications.title} onBack={goBack}>
      <div className={styles.page}>
        <NotificationSetting />
        <Loaded query={muted} loading={<LoadingMembers />}>
          {(kinds) => <NotificationKinds muted={kinds} disabled={isOn === false} />}
        </Loaded>
      </div>
    </Screen>
  )
}
