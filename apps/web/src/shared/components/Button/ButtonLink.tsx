import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = {
  readonly to: string
  readonly variant?: 'primary' | 'secondary' | 'ghost'
  readonly fullWidth?: boolean
  readonly replace?: boolean
  readonly reloadDocument?: boolean
  readonly inNewTab?: boolean
  readonly ariaLabel?: string
  readonly onClick?: () => void
  readonly children: ReactNode
}

export function ButtonLink({
  to,
  variant = 'primary',
  fullWidth = variant !== 'ghost',
  replace = false,
  reloadDocument = false,
  inNewTab = false,
  ariaLabel,
  onClick,
  children,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      replace={replace}
      reloadDocument={reloadDocument}
      target={inNewTab ? '_blank' : undefined}
      rel={inNewTab ? 'noreferrer' : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      className={clsx(styles.button, styles[variant], fullWidth && styles.fullWidth)}
    >
      {children}
    </Link>
  )
}
