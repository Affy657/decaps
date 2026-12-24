import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './Card.module.css'

type CardProps = {
  readonly as?: 'div' | 'article' | 'section' | 'li'
  readonly className?: string | undefined
  readonly children: ReactNode
}

export function Card({ as: Element = 'div', className, children }: CardProps) {
  return (
    <Element className={clsx(styles.card, className)} data-surface="light">
      {children}
    </Element>
  )
}
