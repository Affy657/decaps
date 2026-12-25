import type { ReactNode } from 'react'
import styles from './FavoriteShelf.module.css'

type FavoriteShelfProps = {
  readonly title: string
  readonly children: ReactNode
}

export function FavoriteShelf({ title, children }: FavoriteShelfProps) {
  return (
    <ul className={styles.shelf} aria-label={title}>
      {children}
    </ul>
  )
}
