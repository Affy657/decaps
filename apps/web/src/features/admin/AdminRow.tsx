import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './AdminRow.module.css'

type AdminRowProps = {
  readonly picture: ReactNode
  readonly title: string
  readonly shortened?: boolean
  readonly detail: string
  readonly to?: string
  readonly children?: ReactNode
}

export function AdminRow(props: AdminRowProps) {
  const { picture, title, shortened = false, detail, to, children } = props
  const facts = (
    <>
      <span className={styles.picture} aria-hidden="true">
        {picture}
      </span>
      <span className={styles.body}>
        <span className={styles.words}>
          <span className={clsx(styles.title, shortened && styles.shortened)}>{title}</span>
          <span className={styles.detail}>{detail}</span>
        </span>
        {children}
      </span>
    </>
  )
  return (
    <li className={styles.row}>
      {to === undefined ? (
        <div className={styles.facts}>{facts}</div>
      ) : (
        <Link className={styles.facts} to={to}>
          {facts}
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </Link>
      )}
    </li>
  )
}
