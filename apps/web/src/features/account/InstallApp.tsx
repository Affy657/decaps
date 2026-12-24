import { Download } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './InstallApp.module.css'
import { acceptOffer, useInstallationWay } from './installation'
import { SettingsRow } from './SettingsRow'

const APP_ICON = '/icon-192.png'

function SafariSteps() {
  const { installation } = useTexts()
  return (
    <ol className={styles.steps}>
      {installation.steps.map((step, index) => (
        <li key={step} className={styles.step}>
          <Cap>{index + 1}</Cap>
          <span className={styles.action}>{step}</span>
        </li>
      ))}
    </ol>
  )
}

export function InstallApp() {
  const { common, installation } = useTexts()
  const [open, setOpen] = useState(false)
  const way = useInstallationWay()
  if (way === null) return null

  const close = () => setOpen(false)
  const install = () => {
    acceptOffer()
    close()
  }

  return (
    <>
      <SettingsRow icon={Download} label={installation.open} onClick={() => setOpen(true)} />
      <Sheet open={open} title={installation.title} closeLabel={common.close} onClose={close}>
        <div className={styles.content}>
          <div className={styles.promise}>
            <img className={styles.app} src={APP_ICON} alt="" />
            <p>{installation.ways[way]}</p>
          </div>
          {way === 'safari' && <SafariSteps />}
          {way === 'offer' ? (
            <>
              <Button fullWidth onClick={install}>
                <Download aria-hidden="true" />
                {installation.install}
              </Button>
              <Button variant="secondary" fullWidth onClick={close}>
                {installation.later}
              </Button>
            </>
          ) : (
            <Button fullWidth onClick={close}>
              {installation.understood}
            </Button>
          )}
        </div>
      </Sheet>
    </>
  )
}
