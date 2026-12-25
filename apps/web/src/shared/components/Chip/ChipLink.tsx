import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { BeerColor } from '../../domain/beer'
import styles from './Chip.module.css'

type ChipLinkProps = {
  readonly to: string
  readonly beerColor?: BeerColor
  readonly children: ReactNode
}

export function ChipLink({ to, beerColor, children }: ChipLinkProps) {
  return (
    <Link to={to} className={styles.chip}>
      {beerColor !== undefined && (
        <i className={styles.dot} style={{ '--chip-color': `var(--beer-${beerColor})` }} />
      )}
      {children}
    </Link>
  )
}
