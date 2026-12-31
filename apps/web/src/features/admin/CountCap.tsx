import { Cap } from '@/shared/components/Cap/Cap'
import styles from './CountCap.module.css'

const HIGHEST_SHOWN = 99

type CountCapProps = {
  readonly count: number
  readonly quiet?: boolean
}

export function CountCap({ count, quiet = false }: CountCapProps) {
  if (count === 0) return null
  return (
    <span className={styles.count}>
      <Cap tone={quiet ? 'open' : 'red'}>{count > HIGHEST_SHOWN ? `${HIGHEST_SHOWN}+` : count}</Cap>
    </span>
  )
}
