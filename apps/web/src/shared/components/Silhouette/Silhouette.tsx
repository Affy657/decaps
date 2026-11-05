import { clsx } from 'clsx'
import type { CSSProperties } from 'react'
import type { BeerColor, Container } from '../../domain/beer'
import styles from './Silhouette.module.css'

const SPRITE_URL = '/silhouettes.svg'

type SilhouetteProps = {
  container: Container
  color: BeerColor
  labelColor: string
  capColor: string
  size?: 'sm' | 'md' | 'lg'
  ariaLabel?: string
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
  } as CSSProperties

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
