import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { GhostBadge } from './GhostBadge'
import styles from './GhostPile.module.css'

type GhostPileProps = {
  readonly height: number
  readonly falling?: boolean
}

export function GhostPile({ height, falling = false }: GhostPileProps) {
  return (
    <span className={styles.column} aria-hidden="true">
      <GhostBadge />
      <PileOfCaps ghost falling={falling} caps={Array.from({ length: height }, () => 'blonde')} />
      <span className={styles.name} />
    </span>
  )
}
