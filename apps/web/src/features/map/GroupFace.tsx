import { Cap } from '@/shared/components/Cap/Cap'
import styles from './GroupCap.module.css'

const UNKNOWN = '?'

export function GroupFace({ found }: { readonly found: number }) {
  return (
    <span className={styles.cap}>
      <Cap tone={found === 0 ? 'open' : 'brown'}>{found === 0 ? UNKNOWN : found}</Cap>
    </span>
  )
}
