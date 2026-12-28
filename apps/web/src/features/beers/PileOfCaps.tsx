import { clsx } from 'clsx'
import { Fragment } from 'react'
import type { BeerColor } from '@/shared/domain/beer'
import styles from './PileOfCaps.module.css'
import { usePileSway } from './usePileSway'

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
  readonly loose?: boolean
}

const heightOf = (capCount: number) => (capCount - 1) * CAP_STEP + CAP_HEIGHT

const fromTheBottom = (caps: PileOfCapsProps['caps']) =>
  caps.toReversed().map((color, position) => {
    const left = SLIPS[position % SLIPS.length] ?? 0
    const top = heightOf(caps.length) - CAP_HEIGHT - position * CAP_STEP
    return {
      position,
      style: {
        '--side-color': `var(--beer-${color ?? 'uncolored'})`,
        '--caps-below': position,
        transformOrigin: `${left + PILE_WIDTH / 2}px ${top + CAP_HEIGHT / 2}px`,
      },
      place: `translate(${left} ${top})`,
    }
  })

function moveOf(falling: boolean, pushes: number) {
  if (pushes > 0) return styles.swaying
  return falling ? styles.falling : undefined
}

export function PileOfCaps({
  caps,
  ghost = false,
  falling = false,
  loose = false,
}: PileOfCapsProps) {
  const { pushes, push, swayOf } = usePileSway(caps.length)
  if (caps.length === 0) return null
  const move = moveOf(falling, pushes)
  const placedCaps = fromTheBottom(caps)
  return (
    <svg
      className={clsx(styles.pile, ghost && styles.ghost, loose && styles.loose)}
      viewBox={`0 0 ${PILE_WIDTH} ${heightOf(caps.length)}`}
      aria-hidden="true"
      onClick={loose ? push : undefined}
    >
      <Fragment key={pushes}>
        <g className={styles.edge}>
          {placedCaps.map(({ position, place, style }) => (
            <path
              key={position}
              className={move}
              d={SIDE_CAP}
              transform={place}
              style={{ ...style, ...swayOf(position) }}
            />
          ))}
        </g>
        {placedCaps.map(({ position, place, style }) => (
          <path
            key={position}
            className={clsx(styles.cap, move)}
            d={SIDE_CAP}
            transform={place}
            style={{ ...style, ...swayOf(position) }}
          />
        ))}
      </Fragment>
    </svg>
  )
}
