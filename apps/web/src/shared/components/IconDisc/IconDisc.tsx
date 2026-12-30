import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'
import styles from './IconDisc.module.css'

type IconDiscProps = { readonly icon: LucideIcon; readonly isUrgent?: boolean }

export function IconDisc({ icon: Icon, isUrgent = false }: IconDiscProps) {
  return (
    <span className={clsx(styles.disc, isUrgent && styles.urgent)}>
      <Icon className={styles.icon} aria-hidden="true" />
    </span>
  )
}
