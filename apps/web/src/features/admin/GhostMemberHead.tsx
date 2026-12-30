import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './MemberAdditionsPage.module.css'

export function GhostMemberHead() {
  return (
    <div className={styles.head}>
      <GhostBadge />
      <div className={styles.words}>
        <span className={styles.ghostName}>
          <GhostLine />
        </span>
        <GhostLine length="long" />
        <GhostLine length="long" />
      </div>
    </div>
  )
}
