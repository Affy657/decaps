import type { BeerFormat } from '../../domain/format'
import styles from './FormatIcon.module.css'
import {
  bottleOutline,
  canLines,
  canOutline,
  FORMAT_SHAPES,
  type Bottle,
  type Can,
  type Keg,
} from './formatShapes'

const OUTLINE_WIDTH = 2.6
const DETAIL_WIDTH = 2
const HOOP_WIDTH = 2.4
const CAPSULE_OVERHANG = 1.5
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

function BottleDrawing({ bottle }: { readonly bottle: Bottle }) {
  const { width, height, neckInset } = bottle
  const neck = width * neckInset
  return (
    <>
      <path
        className={styles.container}
        d={bottleOutline(bottle)}
        strokeWidth={OUTLINE_WIDTH}
        strokeLinejoin="round"
      />
      <rect
        className={styles.closure}
        x={neck - CAPSULE_OVERHANG}
        width={width - 2 * (neck - CAPSULE_OVERHANG)}
        height="6"
        rx="1.5"
      />
      <rect
        className={styles.label}
        x={LABEL_INSET}
        y={height * LABEL_TOP}
        width={width - 2 * LABEL_INSET}
        height={height * LABEL_HEIGHT}
        strokeWidth={DETAIL_WIDTH}
      />
    </>
  )
}

function KegDrawing({ keg }: { readonly keg: Keg }) {
  const { width, height, hoops } = keg
  return (
    <>
      <rect className={styles.closure} x="17" y="-5" width="11" height="8" />
      <rect
        className={styles.container}
        width={width}
        height={height}
        rx="9"
        strokeWidth={OUTLINE_WIDTH}
      />
      <path
        className={styles.line}
        d={hoops.map((hoop) => `M0 ${hoop}h${width}`).join('')}
        strokeWidth={HOOP_WIDTH}
      />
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
