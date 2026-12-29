import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './PanelRow.module.css'

type PanelRowProps = {
  readonly to: string
  readonly title: string
  readonly children?: ReactNode
}

export function PanelRow({ to, title, children }: PanelRowProps) {
  return (
    <Link className={styles.link} to={to}>
      <span className={styles.words}>
        <span className={styles.title}>{title}</span> {children}
      </span>
      <ChevronRight className={styles.chevron} aria-hidden="true" />
    </Link>
  )
}
