import {
  bottleOutline,
  canLines,
  canOutline,
  FORMAT_SHAPES,
  handleOutline,
  kegOutline,
  linesAcross,
  swingTopWire,
  type Bottle,
  type Keg,
} from '@/shared/components/FormatIcon/formatShapes'
import type { BeerFormat } from '@/shared/domain/format'
import { beerInitials } from './beerInitials'
import styles from './BeerSilhouette.module.css'

const ROOM_BESIDE = 26
const ROOM_ABOVE = 13
const OUTLINE_WIDTH = 8
const CLOSURE_OVERHANG = 1.5
const STOPPER_WIDTH = 7
const DETAIL_WIDTH = 2
const HANDLE_WIDTH = 3
const KEG_TAP_WIDTH = 11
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

function BottleDetails({ bottle }: { readonly bottle: Bottle }) {
  const { width, height, neckInset, closure, rings } = bottle
  const isSwingTop = closure === 'swingTop'
  const closureWidth = isSwingTop
    ? STOPPER_WIDTH
    : width - 2 * (width * neckInset - CLOSURE_OVERHANG)
  return (
    <>
      {isSwingTop && (
        <path className={styles.lines} d={swingTopWire(bottle)} strokeWidth={DETAIL_WIDTH} />
      )}
      <rect
        className={styles.closure}
        x={(width - closureWidth) / 2}
        y={isSwingTop ? -5 : -1}
        width={closureWidth}
        height={isSwingTop ? 10 : 6}
        rx="1.5"
      />
      <path
        className={styles.lines}
        d={linesAcross(
          width,
          rings.map((ring) => height * ring),
        )}
      />
    </>
  )
}

function KegDetails({ keg: { width, hoops } }: { readonly keg: Keg }) {
  return (
    <>
      <rect
        className={styles.closure}
        x={(width - KEG_TAP_WIDTH) / 2}
        y="-3"
        width={KEG_TAP_WIDTH}
        height="6"
        rx="1.5"
      />
      <path className={styles.lines} d={linesAcross(width, hoops)} />
    </>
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
      <svg className={styles.drawing} viewBox={`${-ROOM_BESIDE} ${-ROOM_ABOVE} ${width} ${height}`}>
        {shape.kind === 'bottle' && shape.hasHandle && (
          <path
            className={styles.outline}
            d={handleOutline(shape)}
            strokeWidth={HANDLE_WIDTH + OUTLINE_WIDTH}
          />
        )}
        <path className={styles.outline} d={outline} strokeWidth={OUTLINE_WIDTH} />
        <path className={styles.container} d={outline} />
        {shape.kind === 'bottle' && shape.hasHandle && (
          <path className={styles.handle} d={handleOutline(shape)} strokeWidth={HANDLE_WIDTH} />
        )}
        {shape.kind === 'can' && <path className={styles.lines} d={canLines(shape)} />}
        {shape.kind === 'keg' && <KegDetails keg={shape} />}
        {shape.kind === 'bottle' && <BottleDetails bottle={shape} />}
      </svg>
      <span className={styles.initials}>{beerInitials(name)}</span>
    </span>
  )
}
