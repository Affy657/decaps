import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = {
  readonly to: string
  readonly variant?: 'primary' | 'secondary' | 'ghost'
  readonly reloadDocument?: boolean
  readonly children: ReactNode
}

export function ButtonLink({
  to,
  variant = 'primary',
  reloadDocument = false,
  children,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      reloadDocument={reloadDocument}
      className={clsx(styles.button, styles[variant], styles.fullWidth)}
    >
      {children}
    </Link>
  )
}
