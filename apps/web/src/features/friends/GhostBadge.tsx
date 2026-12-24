import { Cap } from '@/shared/components/Cap/Cap'
import styles from './GhostBadge.module.css'

export function GhostBadge() {
  return (
    <span className={styles.badge}>
      <Cap>{null}</Cap>
    </span>
  )
}
