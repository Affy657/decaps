import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import styles from './SettingsRow.module.css'

type RowContentProps = {
  readonly icon: LucideIcon
  readonly label: string
  readonly value?: string
}

function RowContent({ icon: Icon, label, value }: RowContentProps) {
  return (
    <>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
      {value !== undefined && <span>{value}</span>}
      <ChevronRight className={styles.icon} aria-hidden="true" />
    </>
  )
}

type SettingsRowProps = RowContentProps & { readonly onClick: () => void }

export function SettingsRow({ onClick, ...content }: SettingsRowProps) {
  return (
    <button type="button" className={styles.row} onClick={onClick}>
      <RowContent {...content} />
    </button>
  )
}

type SettingsLinkProps = RowContentProps & { readonly to: string }

export function SettingsLink({ to, ...content }: SettingsLinkProps) {
  return (
    <Link className={styles.row} to={to}>
      <RowContent {...content} />
    </Link>
  )
}
