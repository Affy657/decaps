import { Bell } from 'lucide-react'
import { useState } from 'react'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { useTexts } from '@/shared/i18n/useTexts'
import { useInstallationWay } from './installation'
import { InstallSheet } from './InstallSheet'
import styles from './NotificationSetting.module.css'
import { Problem } from './Problem'
import { SettingsRow, SettingsToggle } from './SettingsRow'
import { useNotifications } from './useNotifications'

function InstallFirst() {
  const { notifications } = useTexts()
  const [open, setOpen] = useState(false)
  return (
    <>
      <SettingsRow icon={Bell} label={notifications.title} onClick={() => setOpen(true)} />
      <InstallSheet
        way="safari"
        reason={notifications.installFirst}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

export function NotificationSetting() {
  const { notifications } = useTexts()
  const { isOn, turn, error } = useNotifications()
  const way = useInstallationWay()
  if (isOn === undefined) return null
  if (isOn === null) return way === 'safari' ? <InstallFirst /> : null
  return (
    <div className={styles.setting}>
      <WithInfo info={{ title: notifications.title, text: notifications.scope }}>
        <SettingsToggle icon={Bell} label={notifications.title} on={isOn} onChange={turn} />
      </WithInfo>
      <Problem error={error} />
    </div>
  )
}
