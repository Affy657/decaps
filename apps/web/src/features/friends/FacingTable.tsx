import type { ReactNode } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FacingTable.module.css'

type FacingTableProps = {
  readonly username: string
  readonly sideClassName: string | undefined
  readonly children: ReactNode
}

export function FacingTable({ username, sideClassName, children }: FacingTableProps) {
  const { comparison, friends } = useTexts()
  return (
    <table className={styles.table} aria-label={comparison.statistics}>
      <colgroup>
        <col className={sideClassName} />
        <col />
        <col className={sideClassName} />
      </colgroup>
      <thead className={styles.unseen}>
        <tr>
          <th scope="col">{friends.you}</th>
          <th scope="col">{comparison.statistics}</th>
          <th scope="col">{username}</th>
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}
