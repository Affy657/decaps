import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './SettingsRow.module.css'

type SettingsRowProps = {
  readonly icon: LucideIcon
  readonly label: string
  readonly hint?: string
  readonly value?: ReactNode
  readonly onClick: () => void
}

export function SettingsRow({ icon: Icon, label, hint, value, onClick }: SettingsRowProps) {
  return (
    <button type="button" className={styles.row} onClick={onClick}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>
        {label}
        {hint !== undefined && <span className={styles.hint}>{hint}</span>}
      </span>
      {value !== undefined && <span>{value}</span>}
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </button>
  )
}
