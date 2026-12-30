import type { ReactNode } from 'react'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './GhostRow.module.css'

export function GhostRow({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.row}>
      {children}
      <GhostLine />
    </div>
  )
}
