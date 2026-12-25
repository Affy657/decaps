import styles from './ProgressBar.module.css'

type ProgressBarProps = {
  readonly ratio: number
  readonly ariaLabel: string
  readonly ariaValueText?: string
}

export function ProgressBar({ ratio, ariaLabel, ariaValueText }: ProgressBarProps) {
  const percent = Math.round(Math.min(Math.max(ratio, 0), 1) * 100)
  return (
    <span className={styles.track}>
      <progress
        className={styles.value}
        value={percent}
        max={100}
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
      />
      <span className={styles.fill} style={{ '--ratio': `${percent}%` }} />
    </span>
  )
}
