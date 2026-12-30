import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import styles from './ToolRow.module.css'
import { ToolSearch } from './ToolSearch'
import type { SearchToggle } from './useSearchToggle'

type ToolRowProps = {
  readonly label: string
  readonly names: readonly string[]
  readonly search: SearchToggle
  readonly buttons: ReactNode
  readonly children: ReactNode
}

export function ToolRow({ label, names, search, buttons, children }: ToolRowProps) {
  return (
    <div className={clsx(styles.row, search.text !== null && styles.searching)}>
      <div className={styles.buttons}>{buttons}</div>
      {search.text === null ? children : <ToolSearch label={label} names={names} search={search} />}
    </div>
  )
}
