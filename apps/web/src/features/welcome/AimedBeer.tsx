import { photoOf } from '@/features/beers/beerPhotos'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { BarcodeCard } from '@/features/scan/BarcodeCard'
import { AimFrame } from '@/shared/components/AimFrame/AimFrame'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import styles from './AimedBeer.module.css'

const BOTTLE = { name: 'La Factice Ambrée', color: 'amber', catalogPhoto: null } as const
const CAN = photoOf({ name: 'Postiche', format: 'can50' })
const SMALL_CAN = photoOf({ name: 'Houblon Fictif Rouge', format: 'can33' })

export function AimedBeer() {
  return (
    <div className={styles.scene}>
      <span className={styles.left}>
        <CrimpedFrame shape="portrait" cutOut photo={CAN} beerColor="blonde" />
      </span>
      <span className={styles.right}>
        <CrimpedFrame shape="portrait" cutOut photo={SMALL_CAN} beerColor="red" />
      </span>
      <AimFrame look="drawn" sweeping>
        <span className={styles.bottle}>
          <BeerPicture beer={BOTTLE} format="bottle33" />
        </span>
        <span className={styles.barcode}>
          <BarcodeCard />
        </span>
      </AimFrame>
    </div>
  )
}
