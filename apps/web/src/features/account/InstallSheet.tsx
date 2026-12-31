import { Download } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './InstallSheet.module.css'
import { acceptOffer, type InstallationWay } from './installation'
import offer from './offer.module.css'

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

type InstallSheetProps = {
  readonly way: InstallationWay
  readonly reason?: string
  readonly open: boolean
  readonly onClose: () => void
}

export function InstallSheet({ way, reason, open, onClose }: InstallSheetProps) {
  const { common, installation } = useTexts()
  const install = () => {
    acceptOffer()
    onClose()
  }

  return (
    <Sheet open={open} title={installation.title} closeLabel={common.close} onClose={onClose}>
      <div className={offer.content}>
        <div className={offer.promise}>
          <img className={styles.app} src={APP_ICON} alt="" />
          {way !== 'offer' && <p>{reason ?? installation.ways[way]}</p>}
        </div>
        {way === 'safari' && <SafariSteps />}
        {way === 'offer' ? (
          <>
            <Button fullWidth onClick={install}>
              <Download aria-hidden="true" />
              {installation.install}
            </Button>
            <Button variant="secondary" fullWidth onClick={onClose}>
              {installation.later}
            </Button>
          </>
        ) : (
          <Button fullWidth onClick={onClose}>
            {installation.understood}
          </Button>
        )}
      </div>
    </Sheet>
  )
}
