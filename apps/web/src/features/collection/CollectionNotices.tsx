import { useRef } from 'react'
import styles from './CollectionNotices.module.css'
import { RemovalNotice } from './RemovalNotice'
import { UnsavedChange } from './UnsavedChange'

export function CollectionNotices() {
  const notices = useRef<HTMLDivElement>(null)
  return (
    <div ref={notices} tabIndex={-1} className={styles.notices}>
      <UnsavedChange />
      <RemovalNotice onUndone={() => notices.current?.focus({ preventScroll: true })} />
    </div>
  )
}
