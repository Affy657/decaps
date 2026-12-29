import {
  bottleOutline,
  canLines,
  canOutline,
  FORMAT_SHAPES,
  handleOutline,
  kegOutline,
  linesAcross,
} from '@/shared/components/FormatIcon/formatShapes'
import { HardShadow } from '@/shared/components/HardShadow/HardShadow'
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
  bottle: { center: 0.72, letter: 0.44 },
  can: { center: 0.52, letter: 0.42 },
  keg: { center: 0.5, letter: 0.39 },
}

type Shape = (typeof FORMAT_SHAPES)[BeerFormat]

function outlineOf(shape: Shape): string {
  if (shape.kind === 'can') return canOutline(shape)
  if (shape.kind === 'bottle') return bottleOutline(shape)
  return kegOutline(shape)
}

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
  readonly format: BeerFormat
}

export function BeerSilhouette({ name, format }: BeerSilhouetteProps) {
  const shape = FORMAT_SHAPES[format]
  const width = shape.width + 2 * ROOM_BESIDE
  const height = shape.height + 2 * ROOM_ABOVE
  const outline = outlineOf(shape)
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
        <path className={styles.container} d={outline} />
        <path className={styles.lines} d={linesOf(shape)} />
        <path className={styles.lines} d={wire} strokeWidth={WIRE_WIDTH} />
        <path className={styles.closure} d={solid} />
        <path className={styles.grooves} d={grooves} />
      </svg>
      <span className={styles.initials}>{beerInitials(name)}</span>
    </span>
  )
}
