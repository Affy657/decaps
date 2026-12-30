import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { Toggle } from '@/shared/components/Toggle/Toggle'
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
      <span className={styles.words}>
        <span className={styles.label}>
          {label}
          {hint !== undefined && <span className={styles.hint}>{hint}</span>}
        </span>
        {value !== undefined && <span className={styles.value}>{value}</span>}
      </span>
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

type SettingsToggleProps = Pick<RowContentProps, 'icon' | 'label'> & {
  readonly on: boolean
  readonly onChange: (on: boolean) => void
}

export function SettingsToggle({ icon: Icon, label, on, onChange }: SettingsToggleProps) {
  return (
    <label className={styles.row}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
      <Toggle ariaLabel={label} on={on} onChange={onChange} />
    </label>
  )
}

type GhostToggleProps = Pick<RowContentProps, 'icon' | 'label'>

export function GhostToggle({ icon: Icon, label }: GhostToggleProps) {
  return (
    <div className={styles.row}>
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
      <span className={styles.toggle}>
        <GhostButton shape="chip" />
      </span>
    </div>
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
