import styles from './NewMark.module.css'

type NewMarkProps = {
  readonly label: string
}

export function NewMark({ label }: NewMarkProps) {
  return <span className={styles.mark} role="img" aria-label={label} />
}
