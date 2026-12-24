import { Outlet } from 'react-router'
import { BottomBar } from './BottomBar'
import styles from './MainLayout.module.css'

export function MainLayout() {
  return (
    <>
      <div className={styles.content}>
        <Outlet />
      </div>
      <BottomBar />
    </>
  )
}
