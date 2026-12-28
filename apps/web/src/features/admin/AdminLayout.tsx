import { Outlet } from 'react-router'
import styles from './AdminLayout.module.css'
import { AdminNavigation } from './AdminNavigation'
import { ProofSheet } from './ProofSheet'
import { SecondCheckGate } from './SecondCheckGate'

export function AdminLayout() {
  return (
    <SecondCheckGate>
      <ProofSheet>
        <div className={styles.layout}>
          <div className={styles.side} data-surface="light">
            <AdminNavigation />
          </div>
          <div className={styles.page}>
            <Outlet />
          </div>
        </div>
      </ProofSheet>
    </SecondCheckGate>
  )
}
