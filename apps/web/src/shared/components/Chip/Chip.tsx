import { clsx } from 'clsx'
import type { CSSProperties, ReactNode } from 'react'
import type { BeerColor } from '../../domain/beer'
import styles from './Chip.module.css'

type ChipProps = {
  selected?: boolean
  beerColor?: BeerColor
  onClick?: () => void
  children: ReactNode
}

export function Chip({ selected = false, beerColor, onClick, children }: ChipProps) {
  const dotStyle = { '--dot-color': `var(--beer-${beerColor})` } as CSSProperties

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
