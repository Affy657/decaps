import { clsx } from 'clsx'
import { containerOutline, FORMAT_SHAPES } from '@/shared/components/FormatIcon/formatShapes'
import type { BeerFormat } from '@/shared/domain/format'
import styles from './FormatOutline.module.css'

const USUAL_FORMAT: BeerFormat = 'bottle33'
const STROKE_ROOM = 3

type FormatOutlineProps = {
  readonly format: BeerFormat | null
  readonly isFilled?: boolean
}

export function FormatOutline({ format, isFilled = false }: FormatOutlineProps) {
  const shape = FORMAT_SHAPES[format ?? USUAL_FORMAT]
  const width = shape.width + 2 * STROKE_ROOM
  const height = shape.height + 2 * STROKE_ROOM
  return (
    <svg
      className={clsx(styles.outline, isFilled && styles.filled)}
      viewBox={`${-STROKE_ROOM} ${-STROKE_ROOM} ${width} ${height}`}
      aria-hidden="true"
    >
      <path d={containerOutline(shape)} />
    </svg>
  )
}
