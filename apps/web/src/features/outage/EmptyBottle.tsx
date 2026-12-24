import { WifiOff } from 'lucide-react'
import { useId } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import styles from './EmptyBottle.module.css'
import { BOTTLE, LAST_FOAM_BACK, LAST_FOAM_FRONT } from './outageShapes'

export function EmptyBottle() {
  const insideId = useId()
  return (
    <div className={styles.picture}>
      <svg className={styles.bottle} viewBox="-12 -12 124 340" aria-hidden="true">
        <clipPath id={insideId}>
          <path d={BOTTLE} />
        </clipPath>
        <path className={styles.outline} d={BOTTLE} />
        <path className={styles.glass} d={BOTTLE} />
        <g clipPath={`url(#${insideId})`}>
          <rect className={styles.beer} y="294" width="100" height="24" />
          <path className={styles.foamBack} d={LAST_FOAM_BACK} />
          <path className={styles.foamFront} d={LAST_FOAM_FRONT} />
        </g>
        <rect className={styles.stopper} x="27" width="46" height="18" rx="5" />
      </svg>
      <div className={styles.cap}>
        <Cap tone="red">
          <WifiOff className={styles.icon} aria-hidden="true" />
        </Cap>
      </div>
    </div>
  )
}
