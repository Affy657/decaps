import { clsx } from 'clsx'
import {
  canLines,
  containerOutline,
  FORMAT_SHAPES,
  handleOutline,
  linesAcross,
} from '@/shared/components/FormatIcon/formatShapes'
import { HardShadow } from '@/shared/components/HardShadow/HardShadow'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { beerInitials } from './beerInitials'
import styles from './BeerSilhouette.module.css'
import { closureShape } from './closureShapes'

const ROOM_BESIDE = 26
const ROOM_ABOVE = 13
const OUTLINE_WIDTH = 8
const WIRE_WIDTH = 1.8
const HANDLE_WIDTH = 3
const LABELS = {
  bottle: { center: 0.72, height: 0.26, letter: 0.44 },
  can: { center: 0.52, height: 0.48, letter: 0.42 },
  keg: { center: 0.5, height: 0.48, letter: 0.39 },
}

type Shape = (typeof FORMAT_SHAPES)[BeerFormat]

const DARK_LABELS: ReadonlySet<BeerColor | null> = new Set(['red', 'brown', 'black'])

const isGlass = (shape: Shape) => shape.kind === 'bottle' && shape.hasLabel

function linesOf(shape: Shape): string {
  if (shape.kind === 'can') return canLines(shape)
  if (shape.kind === 'keg') return linesAcross(shape.width, shape.hoops)
  return linesAcross(
    shape.width,
    shape.rings.map((ring) => shape.height * ring),
  )
}

type BeerSilhouetteProps = {
  readonly name: string
  readonly color: BeerColor | null
  readonly format: BeerFormat
}

export function BeerSilhouette({ name, color, format }: BeerSilhouetteProps) {
  const shape = FORMAT_SHAPES[format]
  const width = shape.width + 2 * ROOM_BESIDE
  const height = shape.height + 2 * ROOM_ABOVE
  const outline = containerOutline(shape)
  const handle = shape.kind === 'bottle' && shape.hasHandle ? handleOutline(shape) : ''
  const { solid, wire, grooves } = closureShape(shape)
  const box = `${-ROOM_BESIDE} ${-ROOM_ABOVE} ${width} ${height}`
  const border = (
    <>
      <path className={styles.outline} d={outline + solid} strokeWidth={OUTLINE_WIDTH} />
      <path className={styles.border} d={handle} strokeWidth={HANDLE_WIDTH + OUTLINE_WIDTH} />
      <path className={styles.border} d={wire} strokeWidth={WIRE_WIDTH + OUTLINE_WIDTH} />
    </>
  )
  const label = LABELS[shape.kind]
  return (
    <span
      className={styles.silhouette}
      style={{
        '--drawing-width': `${width}`,
        '--drawing-height': `${height}`,
        '--label-offset': `${shape.height * (label.center - 0.5)}`,
        '--label-color': `var(--beer-${color ?? 'uncolored'})`,
        '--label-letter': `${shape.width * label.letter}`,
      }}
      aria-hidden="true"
    >
      <HardShadow className={styles.shadow}>
        <svg className={styles.drawing} viewBox={box}>
          {border}
        </svg>
      </HardShadow>
      <svg className={styles.drawing} viewBox={box}>
        {border}
        <path className={styles.handle} d={handle} strokeWidth={HANDLE_WIDTH} />
        <path className={isGlass(shape) ? styles.glass : styles.metal} d={outline} />
        <path className={styles.lines} d={linesOf(shape)} />
        <rect
          className={styles.label}
          width={shape.width}
          height={shape.height * label.height}
          y={shape.height * (label.center - label.height / 2)}
        />
        <path className={styles.lines} d={wire} strokeWidth={WIRE_WIDTH} />
        <path className={styles.closure} d={solid} />
        <path className={styles.grooves} d={grooves} />
      </svg>
      <span className={clsx(styles.initials, DARK_LABELS.has(color) && styles.onDark)}>
        {beerInitials(name)}
      </span>
    </span>
  )
}
