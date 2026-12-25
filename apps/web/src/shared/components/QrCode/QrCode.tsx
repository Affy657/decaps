import { useMemo } from 'react'
import { CAP_SHAPE_SIZE, CRIMPED_EDGE, CRIMPED_FACE } from '../Cap/capShapes'
import { BRAND_LETTER, BRAND_LETTER_FRAME } from './brandLetter'
import styles from './QrCode.module.css'
import { drawQrCode, EYE_SIZE } from './qrDrawing'

const MARGIN = 3
const EYE_CORNER = 1.9
const PUPIL_SIZE = 3.4
const SEAM = 0.06
const MARK_TILT = -8

type CenteredShapeProps = {
  readonly className: string | undefined
  readonly shape: string
  readonly frame?: number
  readonly center: number
  readonly size: number
}

function CenteredShape({
  className,
  shape,
  frame = CAP_SHAPE_SIZE,
  center,
  size,
}: CenteredShapeProps) {
  const corner = center - size / 2
  return (
    <path
      className={className}
      d={shape}
      transform={`translate(${corner} ${corner}) scale(${size / frame})`}
    />
  )
}

type QrCodeProps = {
  readonly value: string
  readonly ariaLabel: string
}

export function QrCode({ value, ariaLabel }: QrCodeProps) {
  const { size, eyes, mark, modules } = useMemo(() => drawQrCode(value), [value])
  const sideWithMargin = size + 2 * MARGIN
  const markSize = 2 * mark.radius
  return (
    <span className={styles.tile}>
      <svg
        className={styles.code}
        viewBox={`${-MARGIN} ${-MARGIN} ${sideWithMargin} ${sideWithMargin}`}
        role="img"
        aria-label={ariaLabel}
      >
        <path className={styles.modules} d={modules} strokeWidth={SEAM} />
        {eyes.map(({ x, y }) => (
          <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
            <rect
              className={styles.eye}
              x="0.5"
              y="0.5"
              width={EYE_SIZE - 1}
              height={EYE_SIZE - 1}
              rx={EYE_CORNER}
              strokeWidth="1"
            />
            <CenteredShape
              className={styles.pupil}
              shape={CRIMPED_FACE}
              center={EYE_SIZE / 2}
              size={PUPIL_SIZE}
            />
          </g>
        ))}
        <g transform={`rotate(${MARK_TILT} ${mark.center} ${mark.center})`}>
          <g className={styles.mark}>
            <CenteredShape
              className={styles.markEdge}
              shape={CRIMPED_EDGE}
              center={mark.center}
              size={markSize}
            />
            <CenteredShape
              className={styles.pupil}
              shape={CRIMPED_FACE}
              center={mark.center}
              size={markSize}
            />
            <CenteredShape
              className={styles.letter}
              shape={BRAND_LETTER}
              frame={BRAND_LETTER_FRAME}
              center={mark.center}
              size={markSize}
            />
          </g>
        </g>
      </svg>
    </span>
  )
}
