import type { Ref } from 'react'
import styles from './BeerOutline.module.css'
import type { AimedContainer } from './photoProblem'

const OUTLINES = {
  can: {
    width: 42,
    shape:
      'M6 0H36Q38 0 38 2C38 5 42 6 42 10V92C42 96 39 96 38.5 98.5Q38 100 36 100H6Q4 100 3.5 98.5C3 96 0 96 0 92V10C0 6 4 5 4 2Q4 0 6 0Z',
  },
  bottle: {
    width: 30,
    shape:
      'M10 0H20Q21 0 21 1L21.5 4Q21.5 5 20 5V24C20 34 30 36 30 47V95Q30 100 25 100H5Q0 100 0 95V47C0 36 10 34 10 24V5Q8.5 5 8.5 4L9 1Q9 0 10 0Z',
  },
}
const HEIGHT = 100
const ROOM_AROUND = 1
const EVERYWHERE = 'M-2000-2000H2000V2000H-2000Z'

type BeerOutlineProps = {
  readonly container: AimedContainer
  readonly ref: Ref<SVGPathElement>
}

export function BeerOutline({ container, ref }: BeerOutlineProps) {
  const { width, shape } = OUTLINES[container]
  const room = `${-ROOM_AROUND} ${-ROOM_AROUND} ${width + 2 * ROOM_AROUND} ${HEIGHT + 2 * ROOM_AROUND}`
  return (
    <svg className={styles.outline} viewBox={room} aria-hidden="true">
      <path className={styles.veil} d={`${EVERYWHERE}${shape}`} />
      <path ref={ref} className={styles.contour} d={shape} />
    </svg>
  )
}
