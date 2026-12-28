import type { BeerFormat } from '../../domain/format'
import styles from './FormatIcon.module.css'
import {
  bottleOutline,
  canLines,
  canOutline,
  FORMAT_SHAPES,
  handleOutline,
  linesAcross,
  swingTopWire,
  type Bottle,
  type Can,
  type Keg,
} from './formatShapes'

const OUTLINE_WIDTH = 2.6
const DETAIL_WIDTH = 2
const KEG_TAP_OFFSET = 5
const HOOP_WIDTH = 2.4
const CAPSULE_OVERHANG = 1.5
const STOPPER_WIDTH = 7
const SCREW_OVERHANG = 2.5
const LABEL_INSET = 1.5
const LABEL_TOP = 0.62
const LABEL_HEIGHT = 0.2
const MARGIN = 2
const ROOM_ABOVE = 7
const TALLEST_ICON = 69

function CanDrawing({ can }: { readonly can: Can }) {
  return (
    <>
      <path
        className={styles.container}
        d={canOutline(can)}
        strokeWidth={OUTLINE_WIDTH}
        strokeLinejoin="round"
      />
      <path className={styles.line} d={canLines(can)} strokeWidth={DETAIL_WIDTH} />
    </>
  )
}

function Closure({ bottle }: { readonly bottle: Bottle }) {
  const { width, neckInset, closure } = bottle
  const neck = width * neckInset
  if (closure === 'swingTop') {
    return (
      <>
        <path className={styles.line} d={swingTopWire(bottle)} strokeWidth={DETAIL_WIDTH} />
        <rect
          className={styles.closure}
          x={(width - STOPPER_WIDTH) / 2}
          y="-5"
          width={STOPPER_WIDTH}
          height="9"
          rx="2.5"
        />
      </>
    )
  }
  const overhang = closure === 'screw' ? SCREW_OVERHANG : CAPSULE_OVERHANG
  return (
    <rect
      className={styles.closure}
      x={neck - overhang}
      width={width - 2 * (neck - overhang)}
      height="6"
      rx="1.5"
    />
  )
}

function BottleDrawing({ bottle }: { readonly bottle: Bottle }) {
  const { width, height, hasLabel, rings, hasHandle } = bottle
  return (
    <>
      {hasHandle && (
        <path className={styles.line} d={handleOutline(bottle)} strokeWidth={OUTLINE_WIDTH} />
      )}
      <path
        className={styles.container}
        d={bottleOutline(bottle)}
        strokeWidth={OUTLINE_WIDTH}
        strokeLinejoin="round"
      />
      <Closure bottle={bottle} />
      {hasLabel && (
        <rect
          className={styles.label}
          x={LABEL_INSET}
          y={height * LABEL_TOP}
          width={width - 2 * LABEL_INSET}
          height={height * LABEL_HEIGHT}
          strokeWidth={DETAIL_WIDTH}
        />
      )}
      {rings.length > 0 && (
        <path
          className={styles.line}
          d={linesAcross(
            width,
            rings.map((ring) => height * ring),
          )}
          strokeWidth={DETAIL_WIDTH}
        />
      )}
    </>
  )
}

function KegDrawing({ keg }: { readonly keg: Keg }) {
  const { width, height, hoops } = keg
  return (
    <>
      <rect
        className={styles.closure}
        x={width / 2 - KEG_TAP_OFFSET}
        y="-5"
        width="11"
        height="8"
      />
      <rect
        className={styles.container}
        width={width}
        height={height}
        rx="9"
        strokeWidth={OUTLINE_WIDTH}
      />
      <path className={styles.line} d={linesAcross(width, hoops)} strokeWidth={HOOP_WIDTH} />
    </>
  )
}

type FormatIconProps = {
  readonly format: BeerFormat
}

export function FormatIcon({ format }: FormatIconProps) {
  const shape = FORMAT_SHAPES[format]
  const width = shape.width + 2 * MARGIN
  const height = shape.height + MARGIN + ROOM_ABOVE
  const scale = Math.min(1, TALLEST_ICON / height)
  return (
    <svg
      className={styles.icon}
      width={width * scale}
      height={height * scale}
      viewBox={`${-MARGIN} ${-ROOM_ABOVE} ${width} ${height}`}
      aria-hidden="true"
    >
      {shape.kind === 'can' && <CanDrawing can={shape} />}
      {shape.kind === 'bottle' && <BottleDrawing bottle={shape} />}
      {shape.kind === 'keg' && <KegDrawing keg={shape} />}
    </svg>
  )
}
