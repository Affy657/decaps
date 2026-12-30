import { pourOf } from '@/features/beers/pour'
import rowStyles from '@/features/notifications/NotificationRow.module.css'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { placesOf } from '@/shared/placesOf'
import styles from './NotificationsPage.module.css'

const ROWS = 7

function GhostNotification({ place }: { readonly place: number }) {
  return (
    <div className={rowStyles.place}>
      <div className={rowStyles.row}>
        <span className={rowStyles.badge}>
          <GhostBadge />
        </span>
        <span className={rowStyles.words}>
          <span className={rowStyles.event}>
            <GhostLine length="full" />
            <GhostLine length="medium" />
          </span>
          <span className={rowStyles.when}>
            <GhostLine length="short" />
          </span>
        </span>
        <span className={rowStyles.photo} style={pourOf(place)}>
          <CrimpedFrame shape="portrait" look="filling" />
        </span>
      </div>
    </div>
  )
}

export function GhostNotifications() {
  return (
    <Ghosts>
      <div className={styles.periods}>
        <div>
          <div className={styles.title}>
            <GhostLine length="short" />
          </div>
          {placesOf(ROWS).map((place) => (
            <GhostNotification key={place} place={place} />
          ))}
        </div>
      </div>
    </Ghosts>
  )
}
