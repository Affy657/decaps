import { WifiOff } from 'lucide-react'
import { Bottle } from '@/features/beers/Bottle'
import { LooseCap } from '@/features/beers/LooseCap'
import type { LooseCapHold } from '@/features/beers/useLooseCap'
import { Cap } from '@/shared/components/Cap/Cap'
import styles from './EmptyBottle.module.css'
import { LAST_FOAM_BACK, LAST_FOAM_FRONT } from './outageShapes'

type EmptyBottleProps = {
  readonly hold: LooseCapHold
  readonly onUncapped: () => void
}

export function EmptyBottle({ hold, onUncapped }: EmptyBottleProps) {
  return (
    <div className={styles.picture}>
      <Bottle className={styles.tilted}>
        <rect className={styles.beer} y="294" width="100" height="24" />
        <path className={styles.foamBack} d={LAST_FOAM_BACK} />
        <path className={styles.foamFront} d={LAST_FOAM_FRONT} />
      </Bottle>
      <div className={styles.cap}>
        <LooseCap hold={hold} wobbling onFallen={onUncapped}>
          <Cap tone="red">
            <WifiOff className={styles.icon} aria-hidden="true" />
          </Cap>
        </LooseCap>
      </div>
    </div>
  )
}
