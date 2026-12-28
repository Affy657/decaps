import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './AdminRow.module.css'

type AdminRowProps = {
  readonly picture: ReactNode
  readonly title: string
  readonly detail: string
  readonly to?: string
  readonly children?: ReactNode
}

export function AdminRow(props: AdminRowProps) {
  const { picture, title, detail, to, children } = props
  const facts = (
    <>
      <span className={styles.picture} aria-hidden="true">
        {picture}
      </span>
      <div className={styles.words}>
        <span className={styles.title}>{title}</span>
        <span className={styles.detail}>{detail}</span>
        {children}
      </div>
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
