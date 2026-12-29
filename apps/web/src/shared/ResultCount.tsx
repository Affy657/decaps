import { useTexts } from './i18n/useTexts'
import styles from './ResultCount.module.css'

type ResultCountProps = {
  readonly count: number | null
  readonly nothing: string
}

export function ResultCount({ count, nothing }: ResultCountProps) {
  const { common } = useTexts()
  return (
    <p aria-live="polite" className={styles.unseen}>
      {count !== null && (count === 0 ? nothing : common.results(count))}
    </p>
  )
}
