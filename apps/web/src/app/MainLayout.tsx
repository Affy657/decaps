import { Outlet } from 'react-router'
import { UnsavedOpinion } from '@/features/collection/UnsavedOpinion'
import { BottomBar } from './BottomBar'
import styles from './MainLayout.module.css'

export function MainLayout() {
  return (
    <>
      <div className={styles.content}>
        <Outlet />
      </div>
      <div className={styles.unsaved}>
        <UnsavedOpinion />
      </div>
      <BottomBar />
    </>
  )
}
