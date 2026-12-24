import { ChevronRight, type LucideIcon } from 'lucide-react'
import styles from './SettingsRow.module.css'

type SettingsRowProps = {
  readonly icon: LucideIcon
  readonly label: string
  readonly value?: string
  readonly onClick: () => void
}

export function SettingsRow({ icon: Icon, label, value, onClick }: SettingsRowProps) {
  return (
    <button type="button" className={styles.row} onClick={onClick}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
      {value !== undefined && <span>{value}</span>}
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </button>
  )
}
