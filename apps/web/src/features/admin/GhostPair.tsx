import { pourOf } from '@/features/beers/pour'
import { Card } from '@/shared/components/Card/Card'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import styles from './AdminPages.module.css'
import { GhostSheet } from './GhostSheet'
import pair from './PairOfBeers.module.css'

const BEERS = placesOf(2)

export function GhostPair() {
  return (
    <GhostSheet
      facts={
        <div className={pair.frames}>
          {BEERS.map((place) => (
            <div key={place} className={pair.entry} style={pourOf(place)}>
              <CrimpedFrame shape="portrait" look="filling" />
            </div>
          ))}
        </div>
      }
    >
      <div className={styles.details}>
        <div className={pair.pair}>
          {BEERS.map((place) => (
            <div key={place} className={pair.words}>
              <GhostLine length="long" />
              <GhostLine />
            </div>
          ))}
        </div>
        <Card>
          <GhostLine length="full" />
          <GhostLine />
        </Card>
        <GhostButton />
        <GhostButton />
      </div>
    </GhostSheet>
  )
}
