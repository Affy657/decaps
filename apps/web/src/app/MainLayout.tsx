import { Outlet } from 'react-router'
import { CollectionNotices } from '@/features/collection/CollectionNotices'
import { BottomBar } from './BottomBar'
import styles from './MainLayout.module.css'

export function MainLayout() {
  return (
    <>
      <div className={styles.layout}>
        <div className={styles.content}>
          <Outlet />
        </div>
        <CollectionNotices />
      </div>
      <BottomBar />
    </>
  )
}
