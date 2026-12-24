import styles from './Spinner.module.css'

type SpinnerProps = {
  readonly ariaLabel: string
}

export function Spinner({ ariaLabel }: SpinnerProps) {
  return <output aria-label={ariaLabel} className={styles.spinner} />
}
