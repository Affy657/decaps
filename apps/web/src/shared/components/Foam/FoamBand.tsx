import styles from './Foam.module.css'
import { BAND, BAND_SHADE, BAND_SHADOW } from './foamShapes'

export function FoamBand() {
  return (
    <svg
      className={styles.band}
      viewBox="0 0 390 118"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className={styles.shadow} d={BAND_SHADOW} />
      <path className={styles.shade} d={BAND_SHADE} />
      <path className={styles.foam} d={BAND} />
    </svg>
  )
}
