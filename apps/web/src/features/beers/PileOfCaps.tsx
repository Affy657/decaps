import { clsx } from 'clsx'
import { Fragment } from 'react'
import { SIDE_CAP, SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import type { BeerColor } from '@/shared/domain/beer'
import styles from './PileOfCaps.module.css'
import { usePileSway } from './usePileSway'

const CAP_HEIGHT = 20.4
const SLIPS = [-2, 0, 1, 0, 0, 0, 0, 1, 1, 0, 2, 0, 1, 1, -2, 0, 0, 0, -2, 0]

type PileOfCapsProps = {
  readonly caps: readonly (BeerColor | null)[]
  readonly ghost?: boolean
  readonly falling?: boolean
  readonly loose?: boolean
}

const heightOf = (capCount: number) => (capCount - 1) * SIDE_CAP_STEP + CAP_HEIGHT

const boxOf = (capCount: number) => `0 0 ${SIDE_CAP_WIDTH} ${heightOf(capCount)}`

const fromTheBottom = (caps: PileOfCapsProps['caps']) =>
  caps.toReversed().map((color, position) => {
    const left = SLIPS[position % SLIPS.length] ?? 0
    const top = heightOf(caps.length) - CAP_HEIGHT - position * SIDE_CAP_STEP
    return {
      position,
      style: {
        '--side-color': `var(--beer-${color ?? 'uncolored'})`,
        '--caps-below': position,
        transformOrigin: `${left + SIDE_CAP_WIDTH / 2}px ${top + CAP_HEIGHT / 2}px`,
      },
      place: `translate(${left} ${top})`,
    }
  })

function moveOf(falling: boolean, pushes: number) {
  if (pushes > 0) return styles.swaying
  return falling ? styles.falling : undefined
}

export function PlaceOfCaps({ capCount }: { readonly capCount: number }) {
  return (
    capCount > 0 && <svg className={styles.pile} viewBox={boxOf(capCount)} aria-hidden="true" />
  )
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
      viewBox={boxOf(caps.length)}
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
