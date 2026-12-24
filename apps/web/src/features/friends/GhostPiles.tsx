import type { ReactNode } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import styles from './GhostPiles.module.css'
import { PileOfCaps } from './PileOfCaps'

const LEFT_HEIGHTS = [14, 12]
const RIGHT_HEIGHTS = [9, 6]
const MIDDLE_HEIGHT = 10

function GhostPile({ height }: { readonly height: number }) {
  return (
    <span className={styles.column} aria-hidden="true">
      <span className={styles.badge}>
        <Cap>{null}</Cap>
      </span>
      <PileOfCaps ghost caps={Array.from({ length: height }, () => 'blonde')} />
      <span className={styles.name} />
    </span>
  )
}

const ghostPiles = (heights: readonly number[]) =>
  heights.map((height) => <GhostPile key={height} height={height} />)

export function GhostPiles({ children }: { readonly children?: ReactNode }) {
  return (
    <div className={styles.piles}>
      {ghostPiles(LEFT_HEIGHTS)}
      {children ?? <GhostPile height={MIDDLE_HEIGHT} />}
      {ghostPiles(RIGHT_HEIGHTS)}
    </div>
  )
}
