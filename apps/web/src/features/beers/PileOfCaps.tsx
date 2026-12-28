import { clsx } from 'clsx'
import { SIDE_CAP, SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import type { BeerColor } from '@/shared/domain/beer'
import styles from './PileOfCaps.module.css'

const CAP_HEIGHT = 20.4
const SLIPS = [-2, 0, 1, 0, 0, 0, 0, 1, 1, 0, 2, 0, 1, 1, -2, 0, 0, 0, -2, 0]

type PileOfCapsProps = {
  readonly caps: readonly (BeerColor | null)[]
  readonly ghost?: boolean
  readonly falling?: boolean
}

export function PileOfCaps({ caps, ghost = false, falling = false }: PileOfCapsProps) {
  if (caps.length === 0) return null
  const height = (caps.length - 1) * SIDE_CAP_STEP + CAP_HEIGHT
  const fromTheBottom = caps.toReversed().map((color, position) => ({
    position,
    style: { '--side-color': `var(--beer-${color ?? 'uncolored'})`, '--caps-below': position },
    place: `translate(${SLIPS[position % SLIPS.length]} ${height - CAP_HEIGHT - position * SIDE_CAP_STEP})`,
  }))
  return (
    <svg
      className={clsx(styles.pile, ghost && styles.ghost)}
      viewBox={`0 0 ${SIDE_CAP_WIDTH} ${height}`}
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
