import { FillingFrames } from '@/features/beers/FrameGrid'
import { GhostBadge } from './GhostBadge'
import styles from './GhostDay.module.css'

export function GhostDay({ beers }: { readonly beers: number }) {
  return (
    <div>
      <div className={styles.header}>
        <GhostBadge />
        <div className={styles.words}>
          <span className={styles.title} />
          <span className={styles.day} />
        </div>
      </div>
      <div className={styles.beers}>
        <FillingFrames count={beers} />
      </div>
    </div>
  )
}
