import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import type { BeerColor } from '../../domain/beer'
import { vibrate } from '../../feedback/vibrations'
import styles from './Chip.module.css'

type ChipProps = {
  readonly selected?: boolean
  readonly beerColor?: BeerColor
  readonly icon?: ReactNode
  readonly ariaLabel?: string
  readonly onClick?: () => void
  readonly children: ReactNode
}

export function Chip({
  selected = false,
  beerColor,
  icon,
  ariaLabel,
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
      aria-label={ariaLabel}
      aria-pressed={selected}
      onClick={tap}
      className={clsx(styles.chip, selected && styles.selected)}
      style={colorStyle}
    >
      {selected && <Check className={styles.check} aria-hidden="true" />}
      {!selected && beerColor !== undefined && <i className={styles.dot} />}
      {!selected && icon}
      {children}
    </button>
  )
}
