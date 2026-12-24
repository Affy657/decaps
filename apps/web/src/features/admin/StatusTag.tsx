import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './StatusTag.module.css'

type StatusTagProps = {
  readonly tone: 'good' | 'bad' | 'waiting'
  readonly children: ReactNode
}

export function StatusTag({ tone, children }: StatusTagProps) {
  return <span className={clsx(styles.tag, styles[tone])}>{children}</span>
}
