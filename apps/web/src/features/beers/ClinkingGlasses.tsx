import { clsx } from 'clsx'
import styles from './ClinkingGlasses.module.css'

function Glass() {
  return (
    <g className={styles.glass}>
      <path
        className={styles.beer}
        d="M4.6 11h8.8l-.9 11.4a1.6 1.6 0 0 1-1.6 1.6H7.1a1.6 1.6 0 0 1-1.6-1.6Z"
      />
      <path
        className={styles.outline}
        d="M4 8h10l-1.1 14.4A1.8 1.8 0 0 1 11.1 24H6.9a1.8 1.8 0 0 1-1.8-1.6Z"
      />
      <path
        className={styles.foam}
        d="M3.4 9.8a2 2 0 0 1 1.5-3.6 2.8 2.8 0 0 1 5-1 2.4 2.4 0 0 1 4 1.6 1.7 1.7 0 0 1 .5 3.2Z"
      />
    </g>
  )
}

export function ClinkingGlasses({ isClinking }: { readonly isClinking: boolean }) {
  return (
    <svg
      className={clsx(styles.glasses, isClinking && styles.clinking)}
      viewBox="0 0 40 28"
      aria-hidden="true"
    >
      <g transform="translate(1 2)">
        <Glass />
      </g>
      <g transform="translate(39 2) scale(-1 1)">
        <Glass />
      </g>
      <path className={styles.sparks} d="M20 5V1M15.6 5.6 13.4 2.4M24.4 5.6l2.2-3.2" />
    </svg>
  )
}
