import { Cap } from '@/shared/components/Cap/Cap'
import styles from './CountCap.module.css'

const HIGHEST_SHOWN = 99

export function CountCap({ count }: { readonly count: number }) {
  if (count === 0) return null
  return (
    <span className={styles.count}>
      <Cap tone="red">{count > HIGHEST_SHOWN ? `${HIGHEST_SHOWN}+` : count}</Cap>
    </span>
  )
}
