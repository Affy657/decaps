import type { ReactNode } from 'react'
import styles from './ToolRow.module.css'
import { ToolSearch } from './ToolSearch'
import type { SearchToggle } from './useSearchToggle'

type ToolRowProps = {
  readonly label: string
  readonly search: SearchToggle
  readonly buttons: ReactNode
  readonly children: ReactNode
}

export function ToolRow({ label, search, buttons, children }: ToolRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.buttons}>{buttons}</div>
      {search.text === null ? children : <ToolSearch label={label} search={search} />}
    </div>
  )
}
