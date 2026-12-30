import type { ReactNode } from 'react'
import styles from './GhostRow.module.css'

export function GhostRow({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.row}>
      {children}
      <span className={styles.words} />
    </div>
  )
}
