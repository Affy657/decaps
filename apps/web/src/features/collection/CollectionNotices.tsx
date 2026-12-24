import styles from './CollectionNotices.module.css'
import { RemovalNotice } from './RemovalNotice'
import { UnsavedChange } from './UnsavedChange'

export function CollectionNotices() {
  return (
    <div className={styles.notices}>
      <UnsavedChange />
      <RemovalNotice />
    </div>
  )
}
