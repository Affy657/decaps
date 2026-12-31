import { Download } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './InstallSheet.module.css'
import { acceptOffer, type InstallationWay } from './installation'
import { NumberedSteps } from './NumberedSteps'
import offer from './offer.module.css'

const APP_ICON = '/icon-192.png'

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
        {way === 'safari' && <NumberedSteps steps={installation.steps} />}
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
