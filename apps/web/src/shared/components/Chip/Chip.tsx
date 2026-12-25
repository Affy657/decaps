import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import type { BeerColor } from '../../domain/beer'
import { vibrate } from '../../feedback/vibrations'
import styles from './Chip.module.css'

type ChipProps = {
  readonly selected?: boolean
  readonly beerColor?: BeerColor
  readonly filled?: boolean
  readonly onClick?: () => void
  readonly children: ReactNode
}

export function Chip({
  selected = false,
  beerColor,
  filled = false,
  onClick,
  children,
}: ChipProps) {
  const colorStyle =
    beerColor === undefined ? undefined : { '--chip-color': `var(--beer-${beerColor})` }

  const tap = () => {
    vibrate('tap')
    onClick?.()
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={tap}
      className={clsx(
        styles.chip,
        filled && styles.filled,
        filled && beerColor !== undefined && styles[beerColor],
        selected && styles.selected,
      )}
      style={colorStyle}
    >
      {beerColor !== undefined && !filled && <i className={styles.dot} />}
      {children}
    </button>
  )
}
