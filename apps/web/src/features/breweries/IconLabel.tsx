import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import styles from './IconLabel.module.css'

type IconLabelProps = {
  readonly icon: LucideIcon
  readonly children: ReactNode
}

export function IconLabel({ icon: Icon, children }: IconLabelProps) {
  return (
    <span className={styles.label}>
      <Icon className={styles.icon} aria-hidden="true" />
      {children}
    </span>
  )
}
