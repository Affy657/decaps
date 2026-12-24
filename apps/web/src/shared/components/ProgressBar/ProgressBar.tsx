import styles from './ProgressBar.module.css'

type ProgressBarProps = {
  readonly ratio: number
  readonly ariaLabel: string
}

export function ProgressBar({ ratio, ariaLabel }: ProgressBarProps) {
  const percent = Math.round(Math.min(Math.max(ratio, 0), 1) * 100)
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className={styles.fill} style={{ '--ratio': `${percent}%` }} />
    </div>
  )
}
