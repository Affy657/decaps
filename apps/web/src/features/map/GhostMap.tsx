import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import rows from './CountryRows.module.css'
import styles from './MapPage.module.css'

const COUNTRIES = 6

export function GhostMap() {
  return (
    <Ghosts>
      <div className={styles.ghostMap}>
        <GhostButton />
      </div>
      <div className={styles.over}>
        <FoamPanel>
          <div className={styles.panel}>
            <div className={styles.heading}>
              <GhostLine />
            </div>
            <Card>
              {placesOf(COUNTRIES).map((place) => (
                <div key={place} className={rows.country}>
                  <GhostLine length="long" />
                  <span className={rows.ghostBar}>
                    <GhostButton />
                  </span>
                  <GhostLine length="full" />
                </div>
              ))}
            </Card>
          </div>
        </FoamPanel>
      </div>
    </Ghosts>
  )
}
