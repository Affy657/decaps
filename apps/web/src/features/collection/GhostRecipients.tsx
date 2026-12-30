import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import styles from './FriendRow.module.css'

const RECIPIENTS = 5

export function GhostRecipients() {
  return (
    <div className={styles.friends}>
      {placesOf(RECIPIENTS).map((place) => (
        <div key={place} className={styles.place}>
          <span className={styles.friend}>
            <span className={styles.badge}>
              <GhostBadge />
            </span>
            <span className={styles.ghostName}>
              <GhostLine length="long" />
            </span>
          </span>
        </div>
      ))}
    </div>
  )
}
