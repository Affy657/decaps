import type { ReactNode } from 'react'
import styles from './FavoriteTiles.module.css'

export const FAVORITE_PLACES = 4

type FavoriteTilesProps = {
  readonly title: string
  readonly action?: ReactNode
  readonly children: ReactNode
}

export function FavoriteTiles({ title, action, children }: FavoriteTilesProps) {
  return (
    <section>
      <div className={styles.heading}>
        <h2 className={styles.title}>{title}</h2>
        {action}
      </div>
      <ul className={styles.tiles} aria-label={title}>
        {children}
      </ul>
    </section>
  )
}
