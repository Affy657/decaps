import { Check } from 'lucide-react'
import styles from './DoneMark.module.css'

export function DoneMark() {
  return (
    <span className={styles.done}>
      <Check aria-hidden="true" />
    </span>
  )
}
