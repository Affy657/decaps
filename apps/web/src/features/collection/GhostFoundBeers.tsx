import { clsx } from 'clsx'
import { FillingFrames } from '@/features/beers/FrameGrid'
import { Card } from '@/shared/components/Card/Card'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './FoundBeers.module.css'

export function GhostFoundBeers({ count }: { readonly count: number }) {
  return (
    <div className={clsx(styles.beers, styles.ghosts)}>
      <Card>
        <div className={styles.line}>
          <span className={styles.ghostTitle}>
            <GhostLine />
          </span>
        </div>
        <span className={styles.bar}>
          <GhostButton />
        </span>
      </Card>
      <FillingFrames count={count} />
    </div>
  )
}
