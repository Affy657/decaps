import styles from './CountCap.module.css'

type CountCapProps = { readonly count: number; readonly noun: string }

export function CountCap({ count, noun }: CountCapProps) {
  return (
    <span className={styles.words}>
      <span className={styles.count}>{count}</span> {noun}
    </span>
  )
}
