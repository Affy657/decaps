import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './MyPlace.module.css'
import figureStyles from './RankFigure.module.css'
import numberStyles from './RankNumber.module.css'

export function GhostMine() {
  return (
    <span className={styles.mine} aria-hidden="true">
      <GhostBadge />
      <span className={styles.ghostWords}>
        <span className={figureStyles.figure}>
          <span className={numberStyles.rank}>
            <GhostLine length="short" />
          </span>
          <GhostLine length="full" />
        </span>
      </span>
    </span>
  )
}
