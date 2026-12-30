import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import styles from './IconRows.module.css'

type IconRowProps = {
  readonly icon: LucideIcon
  readonly name: string
  readonly action?: ReactNode
  readonly children: ReactNode
}

export function IconRow({ icon: Icon, name, action, children }: IconRowProps) {
  return (
    <li className={styles.row}>
      <Icon className={styles.icon} aria-hidden="true" />
      <div className={styles.words}>
        <span className={styles.name}>{name}</span>
        {children}
      </div>
      {action}
    </li>
  )
}

type GhostIconRowProps = { readonly children: ReactNode }

export function GhostIconRow({ children }: GhostIconRowProps) {
  return (
    <li className={styles.row}>
      <span className={styles.ghost}>
        <GhostButton shape="round" />
      </span>
      <div className={styles.words}>
        <span className={styles.name}>
          <GhostLine />
        </span>
        {children}
      </div>
    </li>
  )
}

type IconRowsProps = {
  readonly ariaLabel: string
  readonly button: ReactNode
  readonly children: ReactNode
}

export function IconRows({ ariaLabel, button, children }: IconRowsProps) {
  return (
    <div className={styles.page}>
      <ul className={styles.list} aria-label={ariaLabel}>
        {children}
      </ul>
      {button}
    </div>
  )
}
