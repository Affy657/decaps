import styles from './FormatsIcon.module.css'

const BOTTLE = 'M5 3h4v4c0 2 2 2.5 2 5v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8c0-2.5 2-3 2-5z'
const CAN = 'M14.5 9h6l1 1.5v9l-1 1.5h-6l-1-1.5v-9z'

export function FormatsIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={BOTTLE} />
      <path d={CAN} />
    </svg>
  )
}
