import { Card } from '@/shared/components/Card/Card'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostBadge } from './GhostBadge'
import styles from './GhostDay.module.css'

export function GhostDay({ beers }: { readonly beers: number }) {
  return (
    <Card className={styles.card}>
      <div className={styles.line}>
        <GhostBadge />
        <span className={styles.words} />
      </div>
      {Array.from({ length: beers }, (_, place) => (
        <div key={place} className={styles.line}>
          <span className={styles.picture}>
            <CrimpedFrame shape="portrait" look="filling" />
          </span>
          <span className={styles.words} />
        </div>
      ))}
    </Card>
  )
}
