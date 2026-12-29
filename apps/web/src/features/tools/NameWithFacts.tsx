import type { ReactNode } from 'react'
import styles from './NameWithFacts.module.css'

type NameWithFactsProps = { readonly name: string; readonly children?: ReactNode }

export function NameWithFacts({ name, children }: NameWithFactsProps) {
  return (
    <span className={styles.words}>
      <span className={styles.name}>{name}</span>
      {children !== undefined && <span className={styles.facts}>{children}</span>}
    </span>
  )
}
