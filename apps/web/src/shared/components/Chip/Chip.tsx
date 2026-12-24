import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import type { BeerColor } from '../../domain/beer'
import styles from './Chip.module.css'

type ChipProps = {
  readonly selected?: boolean
  readonly beerColor?: BeerColor
  readonly onClick?: () => void
  readonly children: ReactNode
}

export function Chip({ selected = false, beerColor, onClick, children }: ChipProps) {
  const dotStyle = { '--dot-color': `var(--beer-${beerColor})` }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={clsx(styles.chip, selected && styles.selected)}
    >
      {beerColor !== undefined && <i className={styles.dot} style={dotStyle} />}
      {children}
    </button>
  )
}
