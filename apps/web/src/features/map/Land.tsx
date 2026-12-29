import { clsx } from 'clsx'
import { memo } from 'react'
import { DRAWN_SCREENS } from './drawnScreens'
import styles from './Land.module.css'
import type { Size, View } from './view'
import world from './world.json'

const COAST_WIDTH = 1.5

type LandProps = {
  readonly drawn: View
  readonly size: Size
  readonly found: ReadonlySet<string>
}

export const Land = memo(function Land({ drawn: { x, y, scale }, size, found }: LandProps) {
  const [width, height] = [size.width, size.height].map((side) => (side * DRAWN_SCREENS) / scale)
  if (width === undefined || height === undefined) return null
  return (
    <svg
      className={styles.land}
      viewBox={`${x - width / 2} ${y - height / 2} ${width} ${height}`}
      strokeWidth={COAST_WIDTH / scale}
      aria-hidden="true"
    >
      {world.map(({ country, shape }) => (
        <path
          key={shape}
          className={clsx(country !== null && found.has(country) && styles.found)}
          d={shape}
        />
      ))}
    </svg>
  )
})
