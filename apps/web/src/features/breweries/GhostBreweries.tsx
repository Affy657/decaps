import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import styles from './BreweriesPage.module.css'
import tile from './BreweryTile.module.css'
import { Coaster } from './Coaster'

const BREWERIES = 12

export function GhostBreweries() {
  return (
    <Ghosts>
      <div className={styles.wall}>
        <div>
          <div className={styles.title}>
            <GhostLine length="short" />
          </div>
          <div className={styles.breweries}>
            {placesOf(BREWERIES).map((place) => (
              <span key={place} className={tile.brewery}>
                <Coaster name="" logo={null} count={0} />
                <span className={tile.ghostName}>
                  <GhostLine length="long" />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </Ghosts>
  )
}
