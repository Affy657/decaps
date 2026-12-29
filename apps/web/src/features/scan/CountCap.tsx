import { fittingInCap } from '@/shared/fittingWords'
import styles from './CountCap.module.css'

type CountCapProps = { readonly count: number; readonly noun: string }

export function CountCap({ count, noun }: CountCapProps) {
  return (
    <span className={styles.words}>
      <span className={styles.count} style={fittingInCap(String(count))}>
        {count}
      </span>{' '}
      <span className={styles.noun} style={fittingInCap(noun)}>
        {noun}
      </span>
    </span>
  )
}
