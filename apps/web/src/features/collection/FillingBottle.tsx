import { Bottle } from '@/features/beers/Bottle'
import styles from './FillingBottle.module.css'

const FOAM_SHADE =
  'M-10 20V-2Q0 -12 12 -4Q24 -14 38 -4Q52 -14 66 -4Q78 -12 90 -4Q102 -13 116 -3V20Z'
const FOAM = 'M-10 16V4Q2 -6 16 3Q30 -7 46 3Q60 -6 74 3Q88 -7 116 4V13Q92 20 70 15Q40 21 14 15Z'

export function FillingBottle() {
  return (
    <Bottle>
      <g className={styles.pour}>
        <rect className={styles.beer} x="-10" y="10" width="126" height="326" />
        <path className={styles.foamShade} d={FOAM_SHADE} />
        <path className={styles.foam} d={FOAM} />
      </g>
    </Bottle>
  )
}
