import { photoOf } from '@/features/beers/beerPhotos'
import { SPILL_BACK, SPILL_FRONT, SPILL_MIDDLE } from './outageShapes'
import styles from './SpilledBottle.module.css'

const BOTTLE = photoOf({ name: 'La Factice Blonde', format: 'bottle25' })

export function SpilledBottle() {
  return (
    <div className={styles.scene}>
      <img className={styles.bottle} src={BOTTLE} alt="" />
      <svg className={styles.spill} viewBox="0 -64 390 456" aria-hidden="true">
        <path className={styles.shadow} d={SPILL_BACK} transform="translate(0 -6)" />
        <path className={styles.back} d={SPILL_BACK} />
        <path className={styles.middle} d={SPILL_MIDDLE} />
        <path className={styles.front} d={SPILL_FRONT} />
      </svg>
    </div>
  )
}
