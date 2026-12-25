import { Download } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { useInstallationWay } from './installation'
import { InstallSheet } from './InstallSheet'
import styles from './InstallSuggestion.module.css'

export function InstallSuggestion() {
  const { installation } = useTexts()
  const [open, setOpen] = useState(false)
  const way = useInstallationWay()
  if (way === null) return null
  return (
    <>
      <div className={styles.suggestion}>
        <p>{installation.suggestion}</p>
        <Button variant="secondary" fullWidth onClick={() => setOpen(true)}>
          <Download aria-hidden="true" />
          {installation.open}
        </Button>
      </div>
      <InstallSheet way={way} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
