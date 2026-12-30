import { Card } from '@/shared/components/Card/Card'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './GhostPlace.module.css'
import placeStyles from './MyPlace.module.css'
import figureStyles from './RankFigure.module.css'

export function GhostPlace() {
  return (
    <Card className={placeStyles.card}>
      <GhostBadge />
      <span className={styles.words}>
        <span className={figureStyles.figure}>
          <span className={figureStyles.rank}>
            <GhostLine length="short" />
          </span>
          <GhostLine length="full" />
        </span>
      </span>
    </Card>
  )
}
