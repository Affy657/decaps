import type { ReactNode } from 'react'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import styles from './FoamPanel.module.css'

export function FoamPanel({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.foam} data-surface="light">
      <FoamEdge />
      <div className={styles.panel}>{children}</div>
    </div>
  )
}
