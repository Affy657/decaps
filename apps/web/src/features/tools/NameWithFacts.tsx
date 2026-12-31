import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import textStyles from '@/styles/text.module.css'
import styles from './NameWithFacts.module.css'

type NameWithFactsProps = { readonly name: string; readonly children?: ReactNode }

export function NameWithFacts({ name, children }: NameWithFactsProps) {
  return (
    <span className={styles.words}>
      <span className={clsx(textStyles.clamped, styles.name)}>{name}</span>
      {children !== undefined && <span className={styles.facts}>{children}</span>}
    </span>
  )
}
