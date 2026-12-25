import { Download } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { useInstallationWay } from './installation'
import { InstallSheet } from './InstallSheet'

export function InstallSuggestion() {
  const { installation } = useTexts()
  const [open, setOpen] = useState(false)
  const way = useInstallationWay()
  if (way === null) return null
  return (
    <>
      <Button variant="secondary" fullWidth onClick={() => setOpen(true)}>
        <Download aria-hidden="true" />
        {installation.open}
      </Button>
      <InstallSheet way={way} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
