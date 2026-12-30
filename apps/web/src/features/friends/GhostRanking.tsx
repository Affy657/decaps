import { Card } from '@/shared/components/Card/Card'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { placesOf } from '@/shared/placesOf'
import { ROWS } from './ranking'
import styles from './Ranking.module.css'
import rowStyles from './RankingRow.module.css'

export function GhostRanking() {
  return (
    <Card className={styles.card}>
      <div className={styles.places}>
        {placesOf(ROWS).map((place) => (
          <div key={place} className={styles.place}>
            <span className={rowStyles.link}>
              <span className={rowStyles.rank}>
                <GhostLine />
              </span>
              <GhostBadge />
              <span className={rowStyles.words}>
                <span className={rowStyles.name}>
                  <GhostLine length="short" />
                </span>
                <span className={rowStyles.ghostBar}>
                  <GhostLine length="long" />
                </span>
              </span>
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}
