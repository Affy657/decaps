import { Bell } from 'lucide-react'
import { useState } from 'react'
import { Card } from '@/shared/components/Card/Card'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { SettingsRow, SettingsToggle } from '@/shared/page/SettingsRow'
import { useInstallationWay } from './installation'
import { InstallSheet } from './InstallSheet'
import { useNotifications } from './useNotifications'

function InstallFirst() {
  const { notifications } = useTexts()
  const { onThisPhone } = usePageTexts().notifications
  const [open, setOpen] = useState(false)
  return (
    <Card>
      <SettingsRow icon={Bell} label={onThisPhone} onClick={() => setOpen(true)} />
      <InstallSheet
        way="safari"
        reason={notifications.installFirst}
        open={open}
        onClose={() => setOpen(false)}
      />
    </Card>
  )
}

export function NotificationSetting() {
  const { notifications } = useTexts()
  const { info, onThisPhone } = usePageTexts().notifications
  const { isOn, turn, error } = useNotifications()
  const way = useInstallationWay()
  if (isOn === undefined) return null
  if (isOn === null) return way === 'safari' ? <InstallFirst /> : null
  return (
    <Card>
      <WithInfo info={{ title: notifications.title, text: info }}>
        <SettingsToggle icon={Bell} label={onThisPhone} on={isOn} onChange={turn} />
      </WithInfo>
      <Problem error={error} />
    </Card>
  )
}
