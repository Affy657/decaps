import { Download } from 'lucide-react'
import { useState } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import { useInstallationWay } from './installation'
import { InstallSheet } from './InstallSheet'
import { SettingsRow } from './SettingsRow'

export function InstallApp() {
  const { installation } = useTexts()
  const [open, setOpen] = useState(false)
  const way = useInstallationWay()
  if (way === null) return null
  return (
    <>
      <SettingsRow icon={Download} label={installation.open} onClick={() => setOpen(true)} />
      <InstallSheet way={way} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
