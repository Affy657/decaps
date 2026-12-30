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
  return (
    <Screen title={settings.devices} onBack={goBack}>
      <PasskeySection passkeys={usePasskeys()} />
      <DevicesSection sessions={useOwnSessions()} />
    </Screen>
  )
}
