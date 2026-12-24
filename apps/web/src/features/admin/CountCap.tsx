import { Cap } from '@/shared/components/Cap/Cap'
import styles from './CountCap.module.css'

export function CountCap({ count }: { readonly count: number }) {
  if (count === 0) return null
  return (
    <span className={styles.count}>
      <Cap tone="red">{count}</Cap>
    </span>
  )
}
