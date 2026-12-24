import { clsx } from 'clsx'
import styles from './Spinner.module.css'

type SpinnerProps = {
  readonly size?: 'md' | 'lg'
  readonly ariaLabel: string
}

export function Spinner({ size = 'md', ariaLabel }: SpinnerProps) {
  return <output aria-label={ariaLabel} className={clsx(styles.spinner, styles[size])} />
}
