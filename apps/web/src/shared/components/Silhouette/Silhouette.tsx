import { clsx } from 'clsx'
import type { BeerColor, Container } from '../../domain/beer'
import styles from './Silhouette.module.css'

const SPRITE_URL = '/silhouettes.svg'

type SilhouetteProps = {
  readonly container: Container
  readonly color: BeerColor
  readonly labelColor: string
  readonly capColor: string
  readonly size?: 'sm' | 'md' | 'lg'
  readonly ariaLabel?: string
}

export function Silhouette({
  container,
  color,
  labelColor,
  capColor,
  size = 'md',
  ariaLabel,
}: SilhouetteProps) {
  const colors = {
    '--b': `var(--beer-${color})`,
    '--l': labelColor,
    '--a': capColor,
  }

  return (
    <svg
      className={clsx(styles.silhouette, styles[size])}
      style={colors}
      role={ariaLabel === undefined ? undefined : 'img'}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel === undefined ? true : undefined}
    >
      <use href={`${SPRITE_URL}#${container}`} />
    </svg>
  )
}
