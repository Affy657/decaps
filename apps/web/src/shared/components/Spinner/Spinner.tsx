import styles from './Spinner.module.css'

type SpinnerProps = {
  ariaLabel: string
}

export function Spinner({ ariaLabel }: SpinnerProps) {
  return <span role="status" aria-label={ariaLabel} className={styles.spinner} />
}
