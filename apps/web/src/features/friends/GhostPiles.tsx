import type { ReactNode } from 'react'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { GhostBadge } from './GhostBadge'
import styles from './GhostPiles.module.css'

const LEFT_HEIGHTS = [14, 12]
const RIGHT_HEIGHTS = [9, 6]
const MIDDLE_HEIGHT = 10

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

export function GhostPiles({ children }: { readonly children?: ReactNode }) {
  const ghostPiles = (heights: readonly number[]) =>
    heights.map((height) => (
      <GhostPile key={height} height={height} falling={children !== undefined} />
    ))
  return (
    <div className={styles.piles}>
      {ghostPiles(LEFT_HEIGHTS)}
      {children ?? <GhostPile height={MIDDLE_HEIGHT} />}
      {ghostPiles(RIGHT_HEIGHTS)}
    </div>
  )
}
