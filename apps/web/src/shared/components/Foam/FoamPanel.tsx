import type { ReactNode } from 'react'
import { foamAtTop } from '../../topOfScreen'
import { FoamEdge } from './FoamEdge'
import styles from './FoamPanel.module.css'

export function FoamPanel({ children }: { readonly children: ReactNode }) {
  return (
    <div ref={foamAtTop} className={styles.foam} data-surface="light">
      <FoamEdge />
      <div className={styles.panel}>{children}</div>
    </div>
  )
}
