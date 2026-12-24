import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './SettingsRow.module.css'

type RowContentProps = {
  readonly icon: LucideIcon
  readonly label: string
  readonly hint?: string
  readonly value?: ReactNode
}

function RowContent({ icon: Icon, label, hint, value }: RowContentProps) {
  return (
    <>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>
        {label}
        {hint !== undefined && <span className={styles.hint}>{hint}</span>}
      </span>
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
