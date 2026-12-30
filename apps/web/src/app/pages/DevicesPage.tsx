import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { DevicesSection } from './DevicesSection'
import { PasskeySection } from './PasskeySection'
import { usePasskeys } from './usePasskeys'
import { useOwnSessions } from './useOwnSessions'

export function DevicesPage() {
  const { settings } = useTexts()
  const goBack = useGoBack(PATHS.settings)
  const passkeys = usePasskeys()
  const sessions = useOwnSessions()

  return (
    <Screen title={settings.devices} onBack={goBack}>
      <Loaded query={sessions} loading={<LoadingMembers />}>
        {(latest) => (
          <>
            <PasskeySection passkeys={passkeys} />
            <DevicesSection sessions={latest} now={new Date(sessions.dataUpdatedAt)} />
          </>
        )}
      </Loaded>
    </Screen>
  )
}
