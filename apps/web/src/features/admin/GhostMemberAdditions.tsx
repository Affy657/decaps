import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import styles from './AdminPages.module.css'
import { GhostAdminRows } from './GhostAdminRows'
import { GhostMemberHead } from './GhostMemberHead'
import { useAdminTexts } from './useAdminTexts'

export function GhostMemberAdditions() {
  const admin = useAdminTexts()
  return (
    <Ghosts>
      <GhostMemberHead />
      <GhostAdminRows heading={<h2 className={styles.heading}>{admin.latest}</h2>} />
    </Ghosts>
  )
}
