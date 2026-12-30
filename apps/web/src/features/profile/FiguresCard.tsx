import type { ReactNode } from 'react'
import styles from './FiguresCard.module.css'

export function FiguresCard({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.card} data-surface="light">
      <ul className={styles.figures}>{children}</ul>
    </div>
  )
}
