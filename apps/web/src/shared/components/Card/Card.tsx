import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './Card.module.css'

type CardProps = {
  as?: 'div' | 'article' | 'section' | 'li'
  className?: string | undefined
  children: ReactNode
}

export function Card({ as: Element = 'div', className, children }: CardProps) {
  return <Element className={clsx(styles.card, className)}>{children}</Element>
}
