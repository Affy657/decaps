import { clsx } from 'clsx'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import { GhostCrate } from './GhostCrate'
import styles from './SeriesShelves.module.css'
import shelf from './Shelf.module.css'

const SHELVES = 3
const CRATES = 2

export function GhostShelves() {
  return (
    <Ghosts>
      <div className={styles.shelves}>
        {placesOf(SHELVES).map((place) => (
          <div key={place} className={shelf.shelf}>
            <span className={shelf.heading}>
              <GhostLine length="short" />
            </span>
            <ul className={clsx(styles.crates, styles.still)}>
              {placesOf(CRATES).map((crate) => (
                <li key={crate}>
                  <GhostCrate />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Ghosts>
  )
}
