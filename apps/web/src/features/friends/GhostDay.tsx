import { Card } from '@/shared/components/Card/Card'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { GhostBadge } from './GhostBadge'
import styles from './GhostDay.module.css'
import { GhostRow } from './GhostRow'

export function GhostDay({ beers }: { readonly beers: number }) {
  return (
    <Card className={styles.card}>
      <GhostRow>
        <GhostBadge />
      </GhostRow>
      {Array.from({ length: beers }, (_, place) => (
        <GhostRow key={place}>
          <span className={styles.picture}>
            <CrimpedFrame shape="portrait" look="filling" />
          </span>
        </GhostRow>
      ))}
    </Card>
  )
}
