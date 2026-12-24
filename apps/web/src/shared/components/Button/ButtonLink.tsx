import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = {
  readonly to: string
  readonly children: ReactNode
}

export function ButtonLink({ to, children }: ButtonLinkProps) {
  return (
    <Link to={to} className={clsx(styles.button, styles.primary, styles.fullWidth)}>
      {children}
    </Link>
  )
}
