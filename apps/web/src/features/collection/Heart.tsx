import styles from './Heart.module.css'

export function Heart() {
  return (
    <svg className={styles.heart} viewBox="-3 -2.5 30 29" aria-hidden="true">
      <path d="M12 20.5C5 15.5 2.5 12 2.5 8.3 2.5 5.5 4.6 3.5 7.2 3.5c2 0 3.7 1 4.8 2.8 1.1-1.8 2.8-2.8 4.8-2.8 2.6 0 4.7 2 4.7 4.8 0 3.7-2.5 7.2-9.5 12.2Z" />
    </svg>
  )
}
