import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './GhostRow.module.css'

export function GhostRow() {
  return (
    <div className={styles.row}>
      <GhostBadge />
      <GhostLine />
    </div>
  )
}
