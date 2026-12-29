import { clsx } from 'clsx'
import { SIDE_CAP, SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import { HardShadow } from '@/shared/components/HardShadow/HardShadow'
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

const shapeOf = (capCount: number) => ({
  aspectRatio: `${SIDE_CAP_WIDTH} / ${heightOf(capCount)}`,
})

const fromTheBottom = (caps: PileOfCapsProps['caps']) =>
  caps.toReversed().map((color, position) => ({
    position,
    color: `var(--beer-${color ?? 'uncolored'})`,
    left: SLIPS[position % SLIPS.length] ?? 0,
    top: heightOf(caps.length) - CAP_HEIGHT - position * SIDE_CAP_STEP,
  }))

export function PlaceOfCaps({ capCount }: { readonly capCount: number }) {
  return (
    capCount > 0 && <span className={styles.pile} style={shapeOf(capCount)} aria-hidden="true" />
  )
}

type PlacedCap = ReturnType<typeof fromTheBottom>[number]

type PartProps = {
  readonly part: 'edge' | 'cap'
  readonly caps: readonly PlacedCap[]
}

function FallingPart({ part, caps }: PartProps) {
  return caps.map(({ position, color, left, top }) => (
    <svg
      key={position}
      className={clsx(styles[part], styles.falling)}
      viewBox={`${-left} 0 ${SIDE_CAP_WIDTH} ${CAP_HEIGHT}`}
      aria-hidden="true"
      style={{
        '--side-color': color,
        '--caps-below': position,
        '--cap-top': `${(100 * top) / CAP_HEIGHT}%`,
      }}
    >
      <path d={SIDE_CAP} />
    </svg>
  ))
}

type StandingPartProps = PartProps & Pick<ReturnType<typeof usePileSway>, 'pushes' | 'swayOf'>

function StandingPart({ part, caps, pushes, swayOf }: StandingPartProps) {
  return (
    <svg key={pushes} className={styles.standing} viewBox={boxOf(caps.length)} aria-hidden="true">
      {caps.map(({ position, color, left, top }) => (
        <path
          key={position}
          className={clsx(styles[part], pushes > 0 && styles.swaying)}
          d={SIDE_CAP}
          transform={`translate(${left} ${top})`}
          style={{
            '--side-color': color,
            transformOrigin: `${left + SIDE_CAP_WIDTH / 2}px ${top + CAP_HEIGHT / 2}px`,
            ...swayOf(position),
          }}
        />
      ))}
    </svg>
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
  const placedCaps = fromTheBottom(caps)
  const draw = (part: PartProps['part']) =>
    falling && pushes === 0 ? (
      <FallingPart part={part} caps={placedCaps} />
    ) : (
      <StandingPart part={part} caps={placedCaps} pushes={pushes} swayOf={swayOf} />
    )
  return (
    <span
      className={clsx(styles.pile, ghost && styles.ghost, loose && styles.loose)}
      style={shapeOf(caps.length)}
      aria-hidden="true"
      onClick={loose ? push : undefined}
    >
      {!ghost && <HardShadow className={styles.shadow}>{draw('edge')}</HardShadow>}
      {draw('edge')}
      {draw('cap')}
    </span>
  )
}
