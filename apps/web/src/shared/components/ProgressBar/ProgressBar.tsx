import styles from './ProgressBar.module.css'

type ProgressBarProps = {
  readonly ratio: number
  readonly from?: number
  readonly ariaLabel: string
  readonly ariaValueText?: string
}

const percentOf = (ratio: number) => Math.round(Math.min(Math.max(ratio, 0), 1) * 100)

export function ProgressBar({ ratio, from = 0, ariaLabel, ariaValueText }: ProgressBarProps) {
  const percent = percentOf(ratio)
  const alreadyFilled = percent === 0 ? 0 : percentOf(from) / percent
  return (
    <span className={styles.track}>
      <progress
        className={styles.value}
        value={percent}
        max={100}
        aria-label={ariaLabel}
        aria-valuetext={ariaValueText}
      />
      <span
        className={styles.fill}
        style={{ '--ratio': `${percent}%`, '--starts-at': `${(alreadyFilled - 1) * 100}%` }}
      />
    </span>
  )
}
