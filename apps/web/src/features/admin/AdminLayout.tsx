import { Outlet } from 'react-router'
import styles from './AdminLayout.module.css'
import { AdminNavigation } from './AdminNavigation'

export function AdminLayout() {
  return (
    <div className={styles.layout}>
      <div className={styles.side} data-surface="light">
        <AdminNavigation />
      </div>
      <div className={styles.page}>
        <Outlet />
      </div>
    </div>
  )
}
