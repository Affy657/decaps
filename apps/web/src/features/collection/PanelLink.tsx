import { clsx } from 'clsx'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import rowStyles from './CardRow.module.css'
import styles from './PanelLink.module.css'

type PanelLinkProps = {
  readonly to: string
  readonly icon: LucideIcon
  readonly title: string
  readonly detail: string
  readonly replace?: boolean
}

export function PanelLink({ to, icon: Icon, title, detail, replace = false }: PanelLinkProps) {
  return (
    <Link className={clsx(rowStyles.row, styles.link)} to={to} replace={replace}>
      <Cap>
        <Icon className={styles.icon} aria-hidden="true" />
      </Cap>
      <span className={styles.words}>
        <strong className={styles.title}>{title}</strong> {detail}
      </span>
      <ChevronRight className={styles.chevron} aria-hidden="true" />
    </Link>
  )
}
