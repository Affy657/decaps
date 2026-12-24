import { clsx } from 'clsx'
import styles from './Foam.module.css'
import {
  COLLAR_BACK,
  COLLAR_BASE,
  COLLAR_BASE_SHADE,
  COLLAR_BASE_SHADOW,
  COLLAR_FRONT,
  COLLAR_MIDDLE,
} from './foamShapes'

export function FoamCollar() {
  return (
    <svg
      className={styles.collar}
      viewBox="0 0 390 528"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g className={clsx(styles.layer, styles.back)}>
        <path className={styles.shadow} d={COLLAR_BACK} transform="translate(0 -7)" />
        <path className={styles.shade} d={COLLAR_BACK} />
      </g>
      <path className={clsx(styles.layer, styles.middle)} d={COLLAR_MIDDLE} />
      <path className={clsx(styles.layer, styles.front)} d={COLLAR_FRONT} />
      <g className={clsx(styles.layer, styles.base)}>
        <path className={styles.shadow} d={COLLAR_BASE_SHADOW} />
        <path className={styles.shade} d={COLLAR_BASE_SHADE} />
        <path className={styles.foam} d={COLLAR_BASE} />
      </g>
    </svg>
  )
}
