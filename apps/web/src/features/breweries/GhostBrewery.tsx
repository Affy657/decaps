import { CalendarDays, MapPin } from 'lucide-react'
import { GhostFoundBeers } from '@/features/collection/GhostFoundBeers'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import styles from './BreweryPage.module.css'
import { Coaster } from './Coaster'
import { IconLabel } from './IconLabel'

const BEERS = 6

export function GhostBrewery() {
  return (
    <Ghosts>
      <div className={styles.identity}>
        <div className={styles.coaster}>
          <Coaster name="" logo={null} count={0} />
        </div>
        <div className={styles.origin}>
          <IconLabel icon={MapPin}>
            <GhostLine length="long" />
          </IconLabel>
          <IconLabel icon={CalendarDays}>
            <GhostLine />
          </IconLabel>
        </div>
      </div>
      <GhostFoundBeers count={BEERS} />
    </Ghosts>
  )
}
