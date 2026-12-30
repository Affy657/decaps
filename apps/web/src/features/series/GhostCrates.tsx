import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import styles from './CategoryPage.module.css'
import { GhostCrate } from './GhostCrate'

const CRATES = 6

export function GhostCrates() {
  return (
    <Ghosts>
      <div className={styles.crates}>
        {placesOf(CRATES).map((place) => (
          <GhostCrate key={place} />
        ))}
      </div>
    </Ghosts>
  )
}
