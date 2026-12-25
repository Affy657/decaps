import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import styles from './PanelLink.module.css'

type PanelLinkProps = {
  readonly to: string
  readonly icon: LucideIcon
  readonly title: string
  readonly detail: string
}

export function PanelLink({ to, icon: Icon, title, detail }: PanelLinkProps) {
  return (
    <Link className={styles.link} to={to}>
      <Cap>
        <Icon className={styles.icon} aria-hidden="true" />
      </Cap>
      <span className={styles.words}>
        <strong className={styles.title}>{title}</strong> {detail}
      </span>
    </Link>
  )
}
