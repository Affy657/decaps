import { clsx } from 'clsx'
import type { BeerColor } from '@/shared/domain/beer'
import styles from './PileOfCaps.module.css'

const SIDE_CAP =
  'M9 0h48q4 0 4.5 4l1.2 8q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0q-3.62 4.5 -7.25 0l1.2 -8q.5 -4 4.5 -4z'
const PILE_WIDTH = 66
const CAP_STEP = 13.4
const CAP_HEIGHT = 20.4
const SLIPS = [-2, 0, 1, 0, 0, 0, 0, 1, 1, 0, 2, 0, 1, 1, -2, 0, 0, 0, -2, 0]

type PileOfCapsProps = {
  readonly caps: readonly (BeerColor | null)[]
  readonly ghost?: boolean
}

export function PileOfCaps({ caps, ghost = false }: PileOfCapsProps) {
  const height = caps.length === 0 ? 0 : (caps.length - 1) * CAP_STEP + CAP_HEIGHT
  const fromTheBottom = caps.toReversed().map((color, position) => ({
    position,
    style: { '--side-color': `var(--beer-${color ?? 'uncolored'})` },
    place: `translate(${SLIPS[position % SLIPS.length]} ${height - CAP_HEIGHT - position * CAP_STEP})`,
  }))
  return (
    <svg
      className={clsx(styles.pile, ghost && styles.ghost)}
      viewBox={`0 0 ${PILE_WIDTH} ${height}`}
      height={height}
      aria-hidden="true"
    >
      <g className={styles.edge}>
        {fromTheBottom.map(({ position, place }) => (
          <path key={position} d={SIDE_CAP} transform={place} />
        ))}
      </g>
      {fromTheBottom.map(({ position, place, style }) => (
        <path key={position} className={styles.cap} d={SIDE_CAP} transform={place} style={style} />
      ))}
    </svg>
  )
}
