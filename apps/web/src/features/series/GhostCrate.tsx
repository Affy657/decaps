import { clsx } from 'clsx'
import { FillingBottle } from '@/features/collection/FillingBottle'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import styles from './Crate.module.css'
import beer from './CratedBeer.module.css'

const BOTTLES = 4

export function GhostCrate() {
  return (
    <div className={clsx(styles.crate, styles.untouched)}>
      <span className={styles.beers}>
        {placesOf(BOTTLES).map((place) => (
          <span key={place} className={beer.place}>
            <span className={beer.beer}>
              <FillingBottle />
            </span>
          </span>
        ))}
      </span>
      <span className={clsx(styles.plank, styles.front)}>
        <span className={styles.ghostTitle}>
          <GhostLine length="long" />
          <GhostLine />
        </span>
        <span className={styles.count}>
          <GhostLine length="short" />
        </span>
      </span>
      <span className={clsx(styles.plank, styles.slat)} />
    </div>
  )
}
