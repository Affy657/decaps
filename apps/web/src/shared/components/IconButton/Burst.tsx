import { clsx } from 'clsx'
import styles from './Burst.module.css'

export function Burst({ on }: { readonly on: boolean }) {
  return <i className={clsx(styles.burst, on && styles.on)} aria-hidden="true" />
}
