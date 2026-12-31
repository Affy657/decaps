import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import textStyles from '@/styles/text.module.css'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './AdminRow.module.css'

type AdminRowProps = {
  readonly picture: ReactNode
  readonly title: string
  readonly detail: string
  readonly to?: string
  readonly actions?: ReactNode
  readonly children?: ReactNode
}

export function AdminRow(props: AdminRowProps) {
  const { picture, title, detail, to, actions, children } = props
  const facts = (
    <>
      <span className={styles.picture} aria-hidden="true">
        {picture}
      </span>
      <div className={styles.words}>
        <span className={clsx(textStyles.clamped, styles.title)}>{title}</span>
        <span className={clsx(textStyles.clamped, styles.detail)}>{detail}</span>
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
          <ChevronRight aria-hidden="true" />
        </Link>
      )}
      {actions !== undefined && <div className={styles.actions}>{actions}</div>}
    </li>
  )
}
