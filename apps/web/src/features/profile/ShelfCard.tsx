import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './ShelfCard.module.css'

type ShelfCardProps = {
  readonly to: string
  readonly title: string
  readonly count: number
  readonly picture: ReactNode
}

export function ShelfCard({ to, title, count, picture }: ShelfCardProps) {
  return (
    <Link className={styles.card} to={to}>
      <span className={styles.inside}>
        <span className={styles.picture} aria-hidden="true">
          {picture}
        </span>
        <span className={styles.words}>
          <span className={styles.count}>{count}</span>{' '}
          <span className={styles.title}>{title}</span>
        </span>
        <ChevronRight className={styles.chevron} aria-hidden="true" />
      </span>
    </Link>
  )
}
