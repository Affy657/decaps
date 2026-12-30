import { pourOf } from '@/features/beers/pour'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './AdminRow.module.css'

export type GhostAdminRowProps = {
  readonly place: number
  readonly picture?: 'beer' | 'cap' | undefined
}

export function GhostAdminRow({ place, picture = 'beer' }: GhostAdminRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.facts}>
        <span className={styles.picture} style={pourOf(place)}>
          {picture === 'cap' ? <GhostBadge /> : <CrimpedFrame shape="portrait" look="filling" />}
        </span>
        <div className={styles.words}>
          <span className={styles.ghostTitle}>
            <GhostLine length="long" />
          </span>
          <GhostLine />
        </div>
      </div>
    </div>
  )
}
