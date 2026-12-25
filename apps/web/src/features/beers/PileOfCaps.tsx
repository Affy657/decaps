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
  readonly falling?: boolean
}

export function PileOfCaps({ caps, ghost = false, falling = false }: PileOfCapsProps) {
  if (caps.length === 0) return null
  const height = (caps.length - 1) * CAP_STEP + CAP_HEIGHT
  const fromTheBottom = caps.toReversed().map((color, position) => ({
    position,
    style: { '--side-color': `var(--beer-${color ?? 'uncolored'})`, '--caps-below': position },
    place: `translate(${SLIPS[position % SLIPS.length]} ${height - CAP_HEIGHT - position * CAP_STEP})`,
  }))
  return (
    <svg
      className={clsx(styles.pile, ghost && styles.ghost)}
      viewBox={`0 0 ${PILE_WIDTH} ${height}`}
      aria-hidden="true"
    >
      <g className={styles.edge}>
        {fromTheBottom.map(({ position, place, style }) => (
          <path
            key={position}
            className={clsx(falling && styles.falling)}
            d={SIDE_CAP}
            transform={place}
            style={style}
          />
        ))}
      </g>
      {fromTheBottom.map(({ position, place, style }) => (
        <path
          key={position}
          className={clsx(styles.cap, falling && styles.falling)}
          d={SIDE_CAP}
          transform={place}
          style={style}
        />
      ))}
    </svg>
  )
}
